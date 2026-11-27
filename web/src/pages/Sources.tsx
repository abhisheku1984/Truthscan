import { useEffect, useState } from 'react';
import { Database, ExternalLink, FileText, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { LoadingState } from '../components/States';

type SourceRow = {
  id: number; register_code: string; title: string; publisher: string; jurisdiction: string;
  source_type: string; url: string; retrieved_date: string; license_notes: string; update_frequency: string;
  document_count: number;
};
type DocRow = { id: number; source_id: number; title: string; url: string; doc_type: string; published_date: string | null; notes: string | null };

const TYPE_LABEL: Record<string, string> = {
  regulator: 'Regulator', gazette: 'Gazette / law', court: 'Court record', api: 'Open API',
  manufacturer: 'Manufacturer', scientific: 'Scientific body', ngo: 'NGO / open data', press: 'Press record',
};

export function SourcesPage() {
  const [data, setData] = useState<{ sources: SourceRow[]; documents: DocRow[]; policy: string[] } | null>(null);

  useEffect(() => {
    api.get<typeof data>('/sources').then(setData as never).catch(() => undefined);
  }, []);

  if (!data) return <div className="container-x py-16"><LoadingState /></div>;

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-3xl text-center">
        <span className="chip mx-auto bg-verify-50 text-verify-700">
          <Database className="h-3.5 w-3.5" /> Last checked 2026-11-27
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Data source register</h1>
        <p className="prose-ts mt-2">
          Every regulatory claim in TruthScan traces back to one of these sources — with the specific document,
          publication date and retrieval date recorded.
        </p>
      </div>

      <div className="card mx-auto mt-10 max-w-3xl px-8 py-7">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <ShieldCheck className="h-5 w-5 text-verify-600" /> Evidence policy
        </h2>
        <ul className="mt-4 space-y-2.5">
          {data.policy.map((p, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-ink-800">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-verify-500" />
              {p}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto mt-10 max-w-5xl space-y-4">
        {data.sources.map((s) => {
          const docs = data.documents.filter((d) => d.source_id === s.id);
          return (
            <div key={s.id} className="card px-7 py-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip bg-ink-900 text-white">{s.register_code}</span>
                    <span className="chip bg-surface-sunken text-ink-700">{TYPE_LABEL[s.source_type] ?? s.source_type}</span>
                    <span className="chip bg-verify-50 text-verify-700">{s.jurisdiction}</span>
                  </div>
                  <h2 className="mt-2.5 font-display text-lg font-bold leading-snug">{s.title}</h2>
                  <p className="text-sm text-ink-600">
                    {s.publisher} · Updates: {s.update_frequency} · Checked {s.retrieved_date}
                  </p>
                </div>
                <a href={s.url} target="_blank" rel="noreferrer" className="btn-ghost shrink-0 px-4 py-2 text-xs">
                  Visit source <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <p className="prose-ts mt-3 rounded-xl bg-surface px-4 py-2.5 text-xs">
                <strong>Reuse &amp; licensing:</strong> {s.license_notes}
              </p>

              {docs.length > 0 && (
                <div className="mt-4 space-y-2">
                  {docs.map((d) => (
                    <div key={d.id} className="flex items-start gap-3 rounded-xl border border-line px-4 py-3">
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-verify-600" />
                      <div className="min-w-0">
                        <a href={d.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-verify-800 hover:underline">
                          {d.title}
                        </a>
                        <p className="text-[11px] text-ink-600">
                          {d.doc_type?.toUpperCase()} {d.published_date ? `· published ${d.published_date}` : ''}
                        </p>
                        {d.notes && <p className="prose-ts mt-1 text-[11px]">{d.notes}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
