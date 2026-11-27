import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  Barcode,
  Camera,
  ChevronRight,
  FileSearch,
  FlaskConical,
  Globe2,
  Scale,
  Search,
  ShieldCheck,
  Siren,
  Sparkles,
} from 'lucide-react';
import { SearchBar } from '../components/SearchBar';
import { api, DEMO_MODE } from '../lib/api';

type Category = {
  slug: string;
  name: string;
  description: string;
  product_count: number;
  icon: string;
};

type Coverage = {
  summary: { products: { verified: number; target: number }; medicines: { verified: number; target: number }; cosmetics: { verified: number; target: number }; supplements: { verified: number; target: number } };
};

type Flagged = {
  counts: { total_actions: number; current: number; historic: number; products_ever_flagged: number };
  actions: { id: number; title: string; action_type: string; regulator: string; jurisdiction: string; published_date: string | null; is_current: boolean }[];
};

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [coverage, setCoverage] = useState<Coverage | null>(null);
  const [flagged, setFlagged] = useState<Flagged | null>(null);

  useEffect(() => {
    api.get<Category[]>('/categories').then(setCategories).catch(() => undefined);
    api.get<Coverage>('/coverage').then(setCoverage).catch(() => undefined);
    api.get<Flagged>('/flagged').then(setFlagged).catch(() => undefined);
  }, []);

  return (
    <div>
      {/* ===== PUNCHY DARK HERO ===== */}
      <section className="hero-punch relative overflow-hidden">
        <div className="grid-fade-dark absolute inset-0" aria-hidden />
        <div className="container-x relative pt-16 pb-20 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center animate-rise">
            <span className="chip bg-white/10 text-saffron-200 ring-1 ring-white/15 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> India-first product safety intelligence
              {DEMO_MODE && <span className="ml-1 rounded-full bg-saffron-500/25 px-2 py-0.5 text-[10px] font-bold text-saffron-200">DEMO</span>}
            </span>
            <h1 className="mt-6 text-balance font-display text-5xl font-extrabold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-[4.4rem]">
              Know What You Use.
              <br />
              <span className="bg-gradient-to-r from-verify-300 via-emerald-300 to-saffron-300 bg-clip-text text-transparent">
                Know What You Consume.
              </span>
            </h1>
            <p className="prose-ts mx-auto mt-6 max-w-2xl text-lg text-verify-100/85">
              Search any product — food, medicine, cosmetic or supplement — and get a dated, source-linked
              intelligence report. No fear. No hype. Just evidence.
            </p>

            {/* search with glow */}
            <div className="mx-auto mt-9 max-w-2xl glow-ring rounded-full">
              <SearchBar large />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm">
              <Link to="/scan" className="btn border border-white/15 bg-white/10 px-5 py-2.5 text-white hover:bg-white/15 transition">
                <Barcode className="h-4 w-4" /> Scan a barcode
              </Link>
              <Link to="/upload" className="btn border border-white/15 bg-white/10 px-5 py-2.5 text-white hover:bg-white/15 transition">
                <Camera className="h-4 w-4" /> Read a label (photo)
              </Link>
              <Link to="/banned" className="btn px-5 py-2.5 text-white btn-saffron">
                <Siren className="h-4 w-4" /> Banned &amp; alerts
              </Link>
            </div>
          </div>

          {/* trust stats strip */}
          <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ['Barcode → report', '2 sec', 'per product'],
              ['Regulatory actions', String(flagged?.counts.total_actions ?? '—'), 'dated &amp; sourced'],
              ['Free', '₹0', 'always'],
              ['Safety scores', 'None', 'we never rate'],
            ].map(([label, value, sub]) => (
              <div key={String(label)} className="rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-5 text-center">
                <p className="font-display text-3xl font-extrabold text-white">{value}</p>
                <p className="mt-1 text-sm font-semibold text-verify-100/85">{label}</p>
                <p className="text-[11px] text-verify-100/50">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== BANNED STRIP ===== */}
      {flagged && (
        <section className="relative z-10 -mt-10">
          <div className="container-x">
            <div className="card overflow-hidden border-status-ban/25 shadow-lift">
              <div className="flex flex-wrap items-center gap-3 border-b border-status-ban/15 bg-gradient-to-r from-status-ban/10 via-status-quality/5 to-transparent px-7 py-4">
                <AlertOctagon className="h-5 w-5 text-status-ban" />
                <h2 className="font-display text-lg font-bold">Banned, recalled or withdrawn — at any time</h2>
                <Link to="/banned" className="btn ml-auto bg-status-ban px-5 py-2 text-sm text-white hover:brightness-110">
                  View all {flagged.counts.total_actions} actions <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid gap-px bg-line sm:grid-cols-3">
                {flagged.actions.slice(0, 3).map((a) => (
                  <Link key={a.id} to="/banned" className="group bg-white px-7 py-5 transition hover:bg-status-ban/[0.04]">
                    <div className="flex items-center gap-2">
                      <span className={`chip ${a.is_current ? 'bg-status-ban/10 text-status-ban' : 'bg-ink-900/5 text-ink-600'}`}>
                        {a.is_current ? 'In force' : 'Historic'}
                      </span>
                      <span className="text-[11px] font-semibold text-ink-600">{a.jurisdiction} · {a.published_date ?? '—'}</span>
                    </div>
                    <p className="mt-2.5 line-clamp-2 text-sm font-semibold leading-snug text-ink-900 group-hover:text-status-ban transition">
                      {a.title}
                    </p>
                    <p className="mt-1 text-xs text-ink-600">{a.regulator}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===== FEATURES ===== */}
      <section className="container-x py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Product intelligence, built like a dossier
          </h2>
          <p className="prose-ts mt-3">
            Every TruthScan report is structured evidence — identity, label, regulatory history, sources and
            explicit limits — never vibes, never verdicts.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: FileSearch,
              title: 'Intelligence Report',
              desc: 'Identity, variant, barcode, label claims and every dated regulatory action — scoped and sourced.',
              to: '/product/maggi-2-minute-noodles-classic',
            },
            {
              icon: Scale,
              title: 'Side-by-side compare',
              desc: 'Compare label claims and regulatory timelines. Missing data stays missing — we never fill gaps with guesses.',
              to: '/compare',
            },
            {
              icon: Camera,
              title: 'Scan & Read',
              desc: 'Scan a barcode or photograph a label — OCR extracts text you can review and correct before searching.',
              to: '/scan',
            },
            {
              icon: FlaskConical,
              title: 'Quantum Lab',
              desc: 'A transparent experiment: real QAOA vs classical optimisers on simulated data — with full metrics.',
              to: '/quantum',
            },
          ].map((f, i) => (
            <Link
              key={f.title}
              to={f.to}
              className="card group relative overflow-hidden px-7 py-8 transition hover:-translate-y-1.5 hover:shadow-lift"
            >
              <div className="absolute right-0 top-0 h-28 w-28 translate-x-8 -translate-y-8 rounded-full bg-verify-100 opacity-60 blur-2xl transition group-hover:bg-saffron-100" />
              <f.icon className="h-8 w-8 text-verify-600 transition group-hover:scale-110" />
              <h3 className="mt-5 font-display text-xl font-bold">{f.title}</h3>
              <p className="prose-ts mt-2 text-sm">{f.desc}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-verify-700">
                Open <ChevronRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
              <span className="absolute right-6 top-6 text-xs font-bold text-ink-600/40">0{i + 1}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="bg-ink-900 py-20">
        <div className="container-x">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            From curiosity to clarity in <span className="text-saffron-300">three steps</span>
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { icon: Search, title: '1 · Find', desc: 'Search by product name, brand, ingredient or barcode — exact or possible matches.' },
              { icon: FileSearch, title: '2 · Read the report', desc: 'Dated regulatory actions, label claims, evidence strength and honest limitations.' },
              { icon: ShieldCheck, title: '3 · Decide with context', desc: 'Save products, report corrections, and always confirm medicine decisions with a doctor.' },
            ].map((s) => (
              <div key={s.title} className="rounded-2xl border border-white/10 bg-white/[0.05] p-8">
                <s.icon className="h-7 w-7 text-verify-300" />
                <h3 className="mt-4 font-display text-xl font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-verify-100/75">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== COVERAGE HONESTY ===== */}
      <section className="container-x py-20">
        <div className="card relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-verify-50 to-transparent" aria-hidden />
          <div className="relative grid gap-10 px-8 py-12 sm:px-12 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="chip bg-verify-100 text-verify-800"><Globe2 className="h-3.5 w-3.5" /> Radical transparency</span>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-[2.6rem]">
                We publish what we <em className="text-verify-700 not-italic">don't</em> know, too
              </h2>
              <p className="prose-ts mt-4">
                TruthScan's seed dataset is intentionally small and verified. Coverage numbers are exact and
                current — not marketing. Where evidence is missing, the report says so.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/coverage" className="btn-primary px-7 py-3.5 text-base">
                  See exact coverage <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/methodology" className="btn-ghost px-7 py-3.5 text-base">How we work</Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {coverage
                ? ([
                    ['Food & Beverage', coverage.summary.products],
                    ['Medicines', coverage.summary.medicines],
                    ['Cosmetics', coverage.summary.cosmetics],
                    ['Supplements', coverage.summary.supplements],
                  ] as const).map(([label, s]) => (
                    <div key={label} className="rounded-2xl border border-line bg-white px-6 py-6">
                      <p className="stat-num">
                        {s.verified}
                        <span className="text-lg text-ink-600">/{s.target}</span>
                      </p>
                      <p className="mt-1 text-sm font-semibold text-ink-800">{label}</p>
                      <div className="mt-3 h-1.5 w-full rounded-full bg-verify-100">
                        <div className="h-1.5 rounded-full bg-verify-500" style={{ width: `${Math.round((s.verified / s.target) * 100)}%` }} />
                      </div>
                    </div>
                  ))
                : null}
            </div>
          </div>
        </div>
      </section>

      {/* ===== RESPONSIBILITY ===== */}
      <section className="container-x pb-24">
        <div className="rounded-3xl bg-gradient-to-br from-verify-600 to-verify-800 px-10 py-12 text-white sm:px-14">
          <div className="max-w-3xl">
            <ShieldCheck className="h-9 w-9" />
            <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Useful for safety awareness. Never a substitute for medical advice.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-white/85">
              For medicines: never stop, start or change anything based on an app. Talk to your doctor or a
              registered pharmacist. TruthScan's job is to show you verified, dated, sourced information — the
              decision stays with you and your clinician.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-white/75">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Evidence-traced claims</span>
              <span className="flex items-center gap-2"><Globe2 className="h-4 w-4" /> Jurisdiction-aware</span>
              <span className="flex items-center gap-2"><Sparkles className="h-4 w-4" /> No fear-mongering</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
