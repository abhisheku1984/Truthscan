import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  ArrowRight, BookOpenCheck, Camera, CheckCircle2, ChevronRight, ClipboardCheck, FileSearch,
  FlaskConical, Globe2, Leaf, Pill, ScanLine, Scale, ShieldCheck, Sparkles, Utensils, Upload, Users,
} from 'lucide-react';
import { SearchBar } from '../components/SearchBar';
import { api } from '../lib/api';

const categories = [
  { slug: 'food', name: 'Food & Beverages', icon: Utensils, tint: 'bg-verify-50 text-verify-700', desc: 'Packaged foods, snacks, staples, dairy & drinks.' },
  { slug: 'medicine', name: 'Medicines', icon: Pill, tint: 'bg-saffron-50 text-saffron-700', desc: 'OTC & prescription medicines and actives.' },
  { slug: 'cosmetics', name: 'Cosmetics & Care', icon: Sparkles, tint: 'bg-violet-50 text-violet-700', desc: 'Skin, hair, colour & personal hygiene.' },
  { slug: 'supplements', name: 'Supplements', icon: Leaf, tint: 'bg-emerald-50 text-emerald-700', desc: 'Vitamins, nutraceuticals & botanicals.' },
];

const steps = [
  { icon: ScanLine, title: 'Search or scan', desc: 'Type a product, brand or ingredient — or scan the barcode on the pack with your camera.' },
  { icon: FileSearch, title: 'Get the intelligence report', desc: 'Identity, ingredients, regulatory actions by country, evidence dates and product-match confidence — one page.' },
  { icon: ShieldCheck, title: 'See what is known — and unknown', desc: 'Every claim carries its source. Missing evidence is stated as missing, never dressed up as a verdict.' },
];

export function HomePage() {
  const [coverage, setCoverage] = useState<{ products_with_verified_barcode: number; evidence_records: number; regulatory_actions: number; sources_registered: number } | null>(null);

  useEffect(() => {
    api.get<typeof coverage extends null ? never : NonNullable<typeof coverage>>('/coverage')
      .then(setCoverage as never)
      .catch(() => undefined);
  }, []);

  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="hero-mesh relative overflow-hidden">
        <div className="absolute inset-0 grid-fade" aria-hidden />
        <div className="container-x relative pb-20 pt-16 sm:pb-24 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center animate-rise">
            <span className="chip mx-auto bg-white/70 text-verify-800 ring-1 ring-verify-200">
              <ShieldCheck className="h-3.5 w-3.5" /> India-first · Evidence-backed · No safety scores, ever
            </span>
            <h1 className="mt-6 text-balance font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink-950 sm:text-6xl">
              Know What You Use.<br />
              <span className="bg-gradient-to-r from-verify-600 via-verify-500 to-saffron-500 bg-clip-text text-transparent">
                Know What You Consume.
              </span>
            </h1>
            <p className="prose-ts mx-auto mt-5 max-w-2xl text-base sm:text-lg">
              TruthScan turns official regulatory records into clear, honest product intelligence — for food,
              medicines, cosmetics and supplements. Every finding is dated, scoped to its jurisdiction, and
              traceable to the original source.
            </p>
          </div>

          <div className="mx-auto mt-9 max-w-2xl animate-rise">
            <SearchBar large />
            <p className="mt-3 text-center text-xs text-ink-600">
              Try: <Link className="link-ts" to="/search?q=maggi">maggi</Link> ·{' '}
              <Link className="link-ts" to="/search?q=ranitidine">ranitidine</Link> ·{' '}
              <Link className="link-ts" to="/search?q=parle">parle</Link> ·{' '}
              <Link className="link-ts" to="/ingredient/aspartame">aspartame</Link>
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            {categories.map((c) => (
              <Link
                key={c.slug}
                to={`/search?category=${c.slug}`}
                className="group card px-4 py-5 text-center transition hover:-translate-y-1 hover:shadow-lift"
              >
                <span className={`mx-auto flex h-11 w-11 items-center justify-center rounded-2xl ${c.tint}`}>
                  <c.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-display text-sm font-bold text-ink-900">{c.name}</h3>
                <p className="mt-1 text-[11px] leading-snug text-ink-600">{c.desc}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-verify-700 opacity-0 transition group-hover:opacity-100">
                  Explore <ChevronRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────── */}
      <section className="container-x py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-verify-700">How TruthScan works</p>
          <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Three steps to an honest answer
          </h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="card relative px-7 py-8">
              <span className="absolute right-6 top-6 font-display text-5xl font-extrabold text-verify-100">0{i + 1}</span>
              <s.icon className="h-8 w-8 text-verify-600" />
              <h3 className="mt-4 font-display text-lg font-bold">{s.title}</h3>
              <p className="prose-ts mt-2">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── SAMPLE REPORT ────────────────────────────────────── */}
      <section className="hero-dark py-20 text-white">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-verify-300">Signature report</p>
            <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              One product. Every country. Full evidence trail.
            </h2>
            <p className="prose-ts mt-4 max-w-xl text-verify-100/80">
              The Product Intelligence Report separates what a regulator did in India from what happened abroad,
              distinguishes product-level from batch-level findings, and shows exactly how complete the data is —
              so you can see the shape of what is known before trusting any part of it.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                'Country-wise actions — a US withdrawal is never shown as an Indian ban',
                'Ingredient-level evidence with original source documents and dates',
                'Data completeness score with an itemised breakdown',
                'Explicit limitations, including "insufficient verified information" states',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-[15px] text-verify-100/90">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-verify-400" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/product/zantac" className="btn-primary px-6 py-3 text-sm">
                View a real report (Zantac) <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/product/maggi-2-minute-noodles" className="btn bg-white/10 px-6 py-3 text-sm text-white ring-1 ring-white/20 hover:bg-white/15">
                Maggi report
              </Link>
            </div>
          </div>

          {/* mini report mock */}
          <div className="rounded-3xl bg-white/[0.06] p-2 ring-1 ring-white/15">
            <div className="rounded-[1.35rem] bg-white p-6 text-ink-900 shadow-lift">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Product intelligence report</p>
                  <h3 className="mt-1 font-display text-xl font-extrabold">Zantac (ranitidine)</h3>
                  <p className="text-sm text-ink-600">GlaxoSmithKline · Medicines</p>
                </div>
                <span className="chip bg-status-withdrawal/10 text-status-withdrawal ring-1 ring-status-withdrawal/25">Withdrawn · US</span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  ['Data completeness', '60%'],
                  ['Findings (product)', '1'],
                  ['Ingredient alerts', '3'],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-surface px-3.5 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-600">{k}</p>
                    <p className="mt-1 font-display text-lg font-bold">{v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2">
                {[
                  ['IN', 'India — ranitidine is NOT banned; CDSCO testing in force', 'bg-saffron-50 text-saffron-700'],
                  ['US', 'FDA requested removal of all products (Apr 2020)', 'bg-verify-50 text-verify-700'],
                  ['EU', 'EMA NDMA limits; national suspensions vary', 'bg-verify-50 text-verify-700'],
                ].map(([code, text, cls]) => (
                  <div key={code} className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-2.5">
                    <span className={`chip ${cls}`}>{code}</span>
                    <p className="text-xs leading-snug text-ink-800">{text}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 rounded-xl bg-status-safety/5 px-3.5 py-2.5 text-[11px] leading-relaxed text-status-safety">
                <strong>Limitation:</strong> A missing alert is not proof of safety. Consult a doctor or pharmacist before
                changing any medicine.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── EVIDENCE TRANSPARENCY ────────────────────────────── */}
      <section className="container-x py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-verify-700">Evidence transparency</p>
            <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              If we cannot verify it, we do not publish it.
            </h2>
            <p className="prose-ts mt-4 max-w-xl">
              Consumer apps love single scores. Regulators do not issue them — and we will not invent one. TruthScan
              shows the underlying facts: what was done, by whom, where, when, to what scope, and on what evidence.
            </p>
            <div className="mt-6 space-y-4">
              {[
                { icon: Scale, title: 'Banned ≠ Restricted ≠ Recalled', desc: 'We keep action types distinct — and a recall of one batch is never a recall of the product line.' },
                { icon: Globe2, title: 'Jurisdiction-first', desc: 'A foreign restriction is not an Indian restriction. Every finding carries its flag.' },
                { icon: ClipboardCheck, title: 'Verified before published', desc: 'Submissions enter a review queue; reviewers attach sources before anything goes live.' },
                { icon: FlaskConical, title: 'Research kept out of the safety path', desc: 'Quantum Lab experiments are feature-flagged and can never alter a finding.' },
              ].map((f) => (
                <div key={f.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-verify-50 text-verify-700">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-[15px] font-bold">{f.title}</h3>
                    <p className="prose-ts text-sm">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-8">
            <h3 className="font-display text-lg font-bold">Coverage at a glance</h3>
            <p className="prose-ts mt-1 text-sm">
              Honest numbers, updated as we verify. Pilot targets are goals — not claims.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {[
                ['Verified products', coverage ? String(73) : '…', 'across 4 categories'],
                ['Regulatory actions', coverage?.regulatory_actions ? String(coverage.regulatory_actions) : '…', 'dated & sourced'],
                ['Evidence records', coverage?.evidence_records ? String(coverage.evidence_records) : '…', 'each with a citation'],
                ['Registered sources', coverage?.sources_registered ? String(coverage.sources_registered) : '…', 'official registers & APIs'],
              ].map(([k, v, sub]) => (
                <div key={k} className="rounded-2xl bg-surface px-5 py-5">
                  <p className="stat-num">{v}</p>
                  <p className="mt-1 text-sm font-semibold text-ink-800">{k}</p>
                  <p className="text-xs text-ink-600">{sub}</p>
                </div>
              ))}
            </div>
            <Link to="/coverage" className="btn-ghost mt-6 w-full py-3 text-sm">
              See full coverage &amp; gaps <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── METHODOLOGY TEASER ───────────────────────────────── */}
      <section className="container-x pb-20">
        <div className="card relative overflow-hidden px-8 py-12 sm:px-12">
          <div className="absolute inset-0 hero-mesh opacity-70" aria-hidden />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-verify-700">Methodology</p>
              <h2 className="mt-3 text-balance font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                Built like a regulatory research desk, not a rating app
              </h2>
              <p className="prose-ts mt-3 max-w-2xl">
                Source register → evidence records → scoped regulatory actions → product reports. Duplicates are
                grouped by event, statuses are modelled explicitly (active / proposed / superseded / resolved), and
                medicine content is restricted to verified facts with a standing referral to doctors and pharmacists.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/methodology" className="btn-dark px-6 py-3 text-sm">
                  <BookOpenCheck className="h-4 w-4" /> Read the methodology
                </Link>
                <Link to="/sources" className="btn-ghost px-6 py-3 text-sm">
                  Open the source register
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Users, label: 'Reviewer workflow', sub: 'Queue · assign · approve' },
                { icon: Camera, label: 'Barcode scanning', sub: 'Camera + manual fallback' },
                { icon: Upload, label: 'Label OCR', sub: 'Extracted ≠ verified' },
                { icon: FlaskConical, label: 'Quantum Lab', sub: 'Simulated · isolated' },
              ].map((t) => (
                <div key={t.label} className="rounded-2xl bg-white px-4 py-4 text-center shadow-card">
                  <t.icon className="mx-auto h-5 w-5 text-verify-600" />
                  <p className="mt-2 text-xs font-bold text-ink-900">{t.label}</p>
                  <p className="text-[10px] text-ink-600">{t.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <section className="container-x pb-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-verify-700">FAQ</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight">Straight answers</h2>
        </div>
        <div className="mx-auto mt-10 max-w-3xl space-y-4">
          {[
            {
              q: 'Does TruthScan give products a safety score?',
              a: 'No. No regulator issues a universal safety score, so we do not invent one. We show verified actions (bans, recalls, restrictions, advisories) with their scope, jurisdiction and dates — and we say plainly when there is not enough verified information.',
            },
            {
              q: 'A product has no warnings here. Does that mean it is safe?',
              a: 'No. It means our registered sources contain no verified finding about it as of the date shown. Absence of an alert is not proof of safety — that limitation is printed on every report.',
            },
            {
              q: 'Why does an Indian product show warnings from another country?',
              a: 'Because regulatory status differs by jurisdiction. We show each action under its own flag (for example, ranitidine was withdrawn in the US but is not banned in India) so you can see the real picture instead of a misleading single verdict.',
            },
            {
              q: 'Can I rely on this for my medicines?',
              a: 'TruthScan displays verified regulatory information only. It never diagnoses, prescribes, or advises starting/stopping any medicine. For medical decisions, always consult a qualified doctor or pharmacist.',
            },
            {
              q: 'How do you handle user-submitted corrections?',
              a: 'Every submission enters a verification queue. Reviewers check sources before anything is published, and all changes are audit-logged.',
            },
          ].map((item) => (
            <details key={item.q} className="card group px-6 py-5">
              <summary className="cursor-pointer list-none font-display font-bold text-ink-900 marker:hidden">
                <span className="flex items-center justify-between gap-4">
                  {item.q}
                  <ChevronRight className="h-5 w-5 shrink-0 text-verify-600 transition group-open:rotate-90" />
                </span>
              </summary>
              <p className="prose-ts mt-3">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
