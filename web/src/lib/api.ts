// TruthScan API client — same-origin in production, Vite proxy in dev.
// When built with VITE_DEMO_MODE=1 (GitHub Pages), calls are served by a
// bundled snapshot of the verified dataset (read-only public demo).
import { demoRequest } from './demo';

export const DEMO_MODE =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_DEMO_MODE === '1' ||
  (globalThis as Record<string, unknown>).__TRUTHSCAN_DEMO__ === true;

export type Json = Record<string, unknown>;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (DEMO_MODE) {
    return demoRequest<T>(path, options);
  }
  const res = await fetch(`/api${path}`, {
    headers: { 'content-type': 'application/json', ...(options.headers ?? {}) },
    credentials: 'include',
    ...options,
  });
  if (!res.ok) {
    let message = `request_failed_${res.status}`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch { /* keep status message */ }
    throw new ApiError(message, res.status);
  }
  return res.json() as Promise<T>;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body: body === undefined ? undefined : JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

// ── shared types (subset used by the UI) ────────────────────────────────
export type SearchHit = {
  type: 'product' | 'ingredient' | 'barcode';
  match: 'exact' | 'possible';
  match_confidence: 'high' | 'medium' | 'low';
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  category: string | null;
  snippet: string | null;
};

export type SearchResponse = {
  query: string;
  exact: SearchHit[];
  possible: SearchHit[];
  ingredient_hits: { id: number; slug: string; name: string; kind: string; plain_summary: string | null; e_number: string | null; ins_number: string | null }[];
};

export type ActionEvidence = {
  id: number;
  claim_type: string;
  claim_text: string;
  evidence_strength: string;
  verification_status: string;
  notes: string | null;
  source_code: string;
  source_url: string;
  source_title: string;
};

export type ShapedAction = {
  id: number;
  action_type: string;
  title: string;
  summary: string;
  jurisdiction: string;
  scope_level: string;
  effective_date: string | null;
  published_date: string | null;
  status: string;
  event_group: string | null;
  regulator: string;
  source: { code: string; title: string; url: string; type: string; document: { title: string; url: string | null; published_date: string | null } | null };
  evidence: ActionEvidence[];
};

export type ProductReport = {
  product: {
    id: number;
    slug: string;
    name: string;
    description: string | null;
    verification_status: string;
    verification_date: string | null;
    last_reviewed_at: string | null;
    category: { slug: string; name: string };
    brand: { name: string; slug: string } | null;
    manufacturer: { name: string; slug: string } | null;
  };
  variants: Record<string, unknown>[];
  product_actions: ShapedAction[];
  ingredient_actions: { ingredient: { id: number; name: string; slug: string; kind: string; plain_summary: string | null }; actions: ShapedAction[] }[];
  identity_evidence: Record<string, unknown>[];
  independent_findings_count: number;
  event_group_count: number;
  completeness: { score: number; breakdown: { key: string; weight: number; complete: boolean }[] };
  limitations: string[];
  retrieved_at: string;
};
