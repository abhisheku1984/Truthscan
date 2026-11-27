// Read-only demo backend for GitHub Pages (VITE_DEMO_MODE=1).
// Serves a bundled snapshot of the verified dataset; auth/saved/submissions
// are simulated locally in the browser so every flow remains demonstrable.
import { ApiError } from './api';

type Snapshot = Record<string, any>;

let snapshotPromise: Promise<Snapshot> | null = null;
function loadSnapshot(): Promise<Snapshot> {
  if (!snapshotPromise) {
    snapshotPromise = import('../demo/snapshot.json').then((m) => (m as { default: Snapshot }).default ?? (m as Snapshot));
  }
  return snapshotPromise;
}

const SESSION_KEY = 'truthscan_demo_session';
const SAVED_KEY = 'truthscan_demo_saved';
const SUBS_KEY = 'truthscan_demo_subs';
const OTP_KEY = 'truthscan_demo_otp';

function getSession(): { id: number; email: string; role: string; phone: string | null; displayName: string | null } | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
  } catch {
    return null;
  }
}
function setSession(u: unknown) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(u));
}

export async function demoRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = options.method ?? 'GET';
  const body = options.body ? JSON.parse(options.body as string) : undefined;
  const [rawPath, rawQuery] = path.split('?');
  const query = new URLSearchParams(rawQuery ?? '');
  const snap = await loadSnapshot();
  const notFound = () => new ApiError('not_found', 404);

  // ── auth ─────────────────────────────────────────────────────────────
  if (rawPath === '/auth/me') {
    const s = getSession();
    if (!s) throw new ApiError('authentication_required', 401);
    return { user: s } as T;
  }
  if (rawPath === '/auth/otp/request') {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    localStorage.setItem(OTP_KEY, code);
    return {
      status: 'sent', provider: 'console', dev_mode: true, dev_otp: code, expires_in_minutes: 5,
      message: 'Public demo — your OTP is displayed here instead of being sent by SMS.',
    } as T;
  }
  if (rawPath === '/auth/otp/verify') {
    const expected = localStorage.getItem(OTP_KEY);
    if (!expected || String(body?.code ?? '').trim() !== expected) throw new ApiError('invalid_otp', 401);
    const phone = String(body?.phone ?? '').replace(/\D/g, '').slice(-10);
    const user = { id: 1000, email: `${phone}@mobile.truthscan.in`, role: 'user', phone, displayName: `+91 ${phone}` };
    setSession(user);
    return { user, token: 'demo-session', message: 'Signed in with mobile OTP (demo)' } as T;
  }
  if (rawPath === '/auth/login') {
    const email = String(body?.email ?? '').toLowerCase();
    const role = email.startsWith('admin') ? 'admin' : email.startsWith('reviewer') ? 'reviewer' : 'user';
    const user = { id: 2000, email, role, phone: null, displayName: email.split('@')[0] };
    setSession(user);
    return { user, token: 'demo-session' } as T;
  }
  if (rawPath === '/auth/logout') {
    localStorage.removeItem(SESSION_KEY);
    return { ok: true } as T;
  }

  // ── saved products & submissions (local) ─────────────────────────────
  if (rawPath === '/me/saved' && method === 'GET') {
    const saved: string[] = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
    return {
      saved: saved.map((slug) => {
        const r = snap.reports[slug];
        return r
          ? { id: r.product.id, slug, name: r.product.name, description: r.product.description, category_name: r.product.category.name, saved_at: new Date().toISOString() }
          : null;
      }).filter(Boolean),
    } as T;
  }
  if (rawPath === '/me/saved' && method === 'POST') {
    const saved: string[] = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
    if (!saved.includes(body?.product_slug)) saved.push(body.product_slug);
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    return { ok: true } as T;
  }
  if (rawPath.startsWith('/me/saved/') && method === 'DELETE') {
    const slug = rawPath.split('/').pop();
    localStorage.setItem(SAVED_KEY, JSON.stringify((JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]') as string[]).filter((s) => s !== slug)));
    return { ok: true } as T;
  }
  if (rawPath === '/me/submissions') {
    return { submissions: JSON.parse(localStorage.getItem(SUBS_KEY) ?? '[]') } as T;
  }
  if (rawPath === '/submissions' && method === 'POST') {
    const subs = JSON.parse(localStorage.getItem(SUBS_KEY) ?? '[]');
    subs.unshift({ id: Date.now(), submission_type: body?.submission_type, payload_json: JSON.stringify(body?.payload ?? {}), status: 'new', created_at: new Date().toISOString(), resolution_note: null });
    localStorage.setItem(SUBS_KEY, JSON.stringify(subs));
    return { id: Date.now(), status: 'new', message: 'Thank you — recorded locally in this public demo.' } as T;
  }

  // ── read-only catalogue ──────────────────────────────────────────────
  if (rawPath === '/categories') return { categories: snap.categories } as T;

  if (rawPath === '/search') {
    const q = (query.get('q') ?? '').trim().toLowerCase();
    const category = query.get('category');
    const exact: unknown[] = [];
    const possible: unknown[] = [];
    if (!q) return { query: q, exact, possible, ingredient_hits: [] } as T;
    for (const p of snap.products as any[]) {
      if (category && p.category_slug !== category) continue;
      const title = p.name.toLowerCase();
      const brand = (p.brand_name ?? '').toLowerCase();
      const hit = { type: 'product', match_confidence: 'high', id: p.id, slug: p.slug, title: p.name, subtitle: [p.brand_name, p.manufacturer_name].filter(Boolean).join(' · '), category: p.category_name, snippet: (p.description ?? '').slice(0, 160) };
      if (title.startsWith(q) || brand === q) exact.push({ ...hit, match: 'exact' });
      else if (title.includes(q) || brand.includes(q) || (p.manufacturer_name ?? '').toLowerCase().includes(q)) possible.push({ ...hit, match: 'possible' });
    }
    const ingredient_hits = (snap.ingredients as any[]).filter((i) =>
      i.name.toLowerCase().includes(q) || i.slug.includes(q)).slice(0, 10);
    return { query: q, exact, possible, ingredient_hits } as T;
  }

  if (rawPath === '/products' && method === 'GET') {
    const category = query.get('category');
    return {
      products: (snap.products as any[]).filter((p) => !category || p.category_slug === category),
      retrieved_at: snap.generated_at,
    } as T;
  }
  if (rawPath.startsWith('/products/')) {
    const slug = rawPath.split('/').pop()!;
    const report = snap.reports[slug];
    if (!report) throw notFound();
    return report as T;
  }
  if (rawPath.startsWith('/barcode/')) {
    const code = rawPath.split('/').pop()!;
    const matches: unknown[] = [];
    for (const [slug, r] of Object.entries<any>(snap.reports)) {
      for (const v of r.variants) {
        for (const b of v.barcodes ?? []) {
          if (b.code === code) {
            matches.push({
              code, verified: !!b.verified, product_slug: slug, product_name: r.product.name, variant_name: v.name,
              match_confidence: b.verified ? 'high' : 'medium',
              match_note: b.verified ? 'Barcode verified against the source database record.' : 'Barcode present but not independently verified against packaging.',
            });
          }
        }
      }
    }
    return {
      code, matches,
      note: matches.length === 0
        ? 'Unknown barcode: no verified product record in TruthScan for this code. This does NOT mean the product is unsafe or fake — the barcode may be new, regional, or simply not yet in our database. Try manual search below.'
        : 'A barcode identifies a product pack, not its safety. Always read the full product report.',
    } as T;
  }
  if (rawPath === '/ingredients') return { ingredients: snap.ingredients, retrieved_at: snap.generated_at } as T;
  if (rawPath.startsWith('/ingredients/')) {
    const slug = rawPath.split('/').pop()!;
    const detail = snap.ingredient_details?.[slug];
    if (!detail) throw notFound();
    return detail as T;
  }
  if (rawPath === '/compare') {
    const slugs = (query.get('slugs') ?? '').split(',').filter(Boolean);
    const reports = slugs.map((s) => snap.reports[s]).filter(Boolean);
    return {
      products: reports.map((r: any) => r.product),
      rows: [
        { key: 'category', label: 'Category', values: reports.map((r: any) => r.product.category.name) },
        { key: 'brand', label: 'Brand', values: reports.map((r: any) => r.product.brand?.name ?? '—') },
        { key: 'manufacturer', label: 'Manufacturer', values: reports.map((r: any) => r.product.manufacturer?.name ?? '—') },
        { key: 'verification', label: 'Verification status', values: reports.map((r: any) => r.product.verification_status) },
        { key: 'completeness', label: 'Data completeness', values: reports.map((r: any) => `${r.completeness.score}%`) },
        { key: 'variants', label: 'Variants recorded', values: reports.map((r: any) => String(r.variants.length)) },
        { key: 'barcode', label: 'Verified barcode', values: reports.map((r: any) => (r.variants.some((v: any) => v.barcodes?.length) ? 'Yes' : 'Not yet')) },
        { key: 'ingredients', label: 'Ingredient links', values: reports.map((r: any) => String(r.variants.reduce((n: number, v: any) => n + v.ingredient_links.length, 0))) },
        {
          key: 'findings', label: 'Regulatory findings (product scope)',
          values: reports.map((r: any) => (r.product_actions.length === 0
            ? `None recorded as of ${snap.generated_at} (not proof of safety)`
            : r.product_actions.map((a: any) => `${a.action_type} · ${a.jurisdiction}`).join('; '))),
        },
      ],
      note: 'Comparison uses verified attributes only. Missing values are shown as unknown and are never estimated.',
    } as T;
  }
  if (rawPath === '/actions') return { actions: snap.actions, retrieved_at: snap.generated_at } as T;
  if (rawPath === '/sources') return snap.sources_payload as T;
  if (rawPath === '/coverage') return snap.coverage as T;
  if (rawPath === '/flagged') return snap.flagged as T;
  if (rawPath === '/quantum/status') return snap.quantum_status as T;
  if (rawPath === '/quantum/results') return snap.quantum_results as T;

  // ── admin surfaces in demo: read-only stats, empty operational lists ──
  if (rawPath.startsWith('/admin/stats')) {
    return {
      products: snap.products.length, variants: 0, ingredients: snap.ingredients.length,
      regulatory_actions: snap.actions.length, evidence_records: snap.coverage.evidence_records,
      sources: snap.coverage.sources_registered, open_review_tasks: 0, new_submissions: 0, users: 1,
      by_category: snap.categories.map((c: any) => ({ slug: c.slug, name: c.name, n: c.product_count })),
      by_verification: [], recent_audit: [],
    } as T;
  }
  if (rawPath.startsWith('/admin/')) {
    // operational admin writes are disabled in the public demo
    if (method === 'GET') {
      const entity = rawPath.split('/').pop()!;
      return { [entity]: [], tasks: [], submissions: [], users: [], audit: [], imports: [], reference: {} } as T;
    }
    throw new ApiError('demo_read_only', 403);
  }

  throw notFound();
}
