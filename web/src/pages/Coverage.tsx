import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Info, Target } from 'lucide-react';
import { api } from '../lib/api';
import { LoadingState } from '../components/States';

type CoverageData = {
  categories: { slug: string; name: string; n: number; target: number; pct_of_target: number | null }[];
  verification: { verification_status: string; n: number }[];
  products_with_verified_barcode: number;
  variants_with_label_transcription: number;
  sources_registered: number;
  evidence_records: number;
  regulatory_actions: number;
  note: string;
};

export function CoveragePage() {
  const [data, setData] = useState<CoverageData | null>(null);

  useEffect(() => {
    api.get<CoverageData>('/coverage').then(setData).catch(() => undefined);
  }, []);

  if (!data) return <div className="container-x py-16"><LoadingState /></div>;

  const totalProducts = data.categories.reduce((n, c) => n + Number(c.n), 0);

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-3xl text-center">
        <span className="chip mx-auto bg-verify-50 text-verify-700">
          <Target className="h-3.5 w-3.5" /> Honest numbers, refreshed continuously
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Coverage &amp; limits</h1>
        <p className="prose-ts mt-2">
          TruthScan publishes only what can be verified. This page shows exactly how far the verified database goes —
          and where the gaps are.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
        {[
          ['Verified products', String(totalProducts), 'across four categories'],
          ['Regulatory actions', String(data.regulatory_actions), 'each dated & sourced'],
          ['Evidence records', String(data.evidence_records), 'with citations'],
        ].map(([label, value, sub]) => (
          <div key={label} className="card px-6 py-7 text-center">
            <p className="stat-num text-4xl">{value}</p>
            <p className="mt-1.5 font-semibold text-ink-800">{label}</p>
            <p className="text-xs text-ink-600">{sub}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-4xl">
        <div className="card px-8 py-8">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <BarChart3 className="h-5 w-5 text-verify-600" /> Verified coverage vs pilot targets
          </h2>
          <div className="mt-6 space-y-6">
            {data.categories.map((c) => (
              <div key={c.slug}>
                <div className="flex items-center justify-between text-sm">
                  <Link to={`/search?category=${c.slug}`} className="font-semibold text-ink-900 hover:text-verify-700 transition">
                    {c.name}
                  </Link>
                  <span className="text-ink-600">
                    <strong className="text-ink-900">{c.n}</strong> verified / target {c.target} ({c.pct_of_target ?? 0}%)
                  </span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-sunken">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-verify-500 to-verify-400 transition-all"
                    style={{ width: `${Math.max(2, Math.min(100, c.pct_of_target ?? 0))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-surface px-5 py-4">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Products with verified barcode</p>
              <p className="mt-1 font-display text-2xl font-bold">{data.products_with_verified_barcode}</p>
            </div>
            <div className="rounded-2xl bg-surface px-5 py-4">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Label transcriptions</p>
              <p className="mt-1 font-display text-2xl font-bold">{data.variants_with_label_transcription}</p>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-surface-sunken px-5 py-4">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-verify-600" />
            <p className="prose-ts text-sm">{data.note}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-4xl">
        <div className="card px-8 py-8">
          <h2 className="font-display text-xl font-bold">What "verified" means here</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {data.verification.map((v) => (
              <div key={v.verification_status} className="flex items-center justify-between rounded-2xl border border-line px-5 py-3.5">
                <span className="text-sm font-semibold capitalize text-ink-800">{v.verification_status.replace(/_/g, ' ')}</span>
                <span className="font-display text-lg font-bold">{v.n}</span>
              </div>
            ))}
          </div>
          <ul className="mt-6 space-y-2.5 text-[15px] leading-relaxed text-ink-800">
            <li><strong>Verified</strong> — identity and at least one evidence record traceable to a registered source.</li>
            <li><strong>Identity verified</strong> — brand/manufacturer identity confirmed; label transcription pending.</li>
            <li><strong>Needs review / Unverified</strong> — not published in public search results as facts.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
