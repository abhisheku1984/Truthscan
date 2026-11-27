import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Beaker, ExternalLink, Link2 } from 'lucide-react';
import { api, type ShapedAction } from '../lib/api';
import { ActionCard } from '../components/ActionCard';
import { ErrorState, InsufficientInfo, LoadingState } from '../components/States';

type IngredientResponse = {
  ingredient: Record<string, unknown>;
  synonyms: { synonym: string }[];
  identifiers: { system: string; value: string }[];
  actions: ShapedAction[];
  present_in: { id: number; slug: string; name: string }[];
  evidence: Record<string, unknown>[];
  limitation: string;
  retrieved_at: string;
};

export function IngredientPage() {
  const { slug } = useParams();
  const [data, setData] = useState<IngredientResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(null);
    api
      .get<IngredientResponse>(`/ingredients/${slug}`)
      .then(setData)
      .catch((e) => setError(e.message));
    window.scrollTo(0, 0);
  }, [slug]);

  if (error) return <div className="container-x py-16"><ErrorState message={error} /></div>;
  if (!data) return <div className="container-x py-16"><LoadingState /></div>;

  const ing = data.ingredient as any;

  return (
    <div className="container-x py-10">
      <Link to="/search" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-600 hover:text-verify-700 transition">
        <ArrowLeft className="h-4 w-4" /> Back to search
      </Link>

      <header className="card hero-mesh px-8 py-9">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip bg-verify-100 text-verify-800">
            <Beaker className="h-3.5 w-3.5" /> {String(ing.kind).replace(/_/g, ' ')}
          </span>
          {ing.e_number && <span className="chip bg-white/80 text-ink-800">{ing.e_number}</span>}
          {ing.ins_number && <span className="chip bg-white/80 text-ink-800">INS {ing.ins_number}</span>}
          {ing.cas_number && <span className="chip bg-white/80 text-ink-800">CAS {ing.cas_number}</span>}
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-[2.4rem]">{String(ing.name)}</h1>
        <p className="prose-ts mt-1 text-sm">{String(ing.common_uses)}</p>
        {ing.plain_summary && (
          <div className="mt-5 rounded-2xl border border-line bg-white px-6 py-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-verify-700">What consumers should know</h2>
            <p className="prose-ts mt-2">{String(ing.plain_summary)}</p>
          </div>
        )}
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-2xl font-extrabold tracking-tight">Regulatory evidence</h2>
            <p className="prose-ts mt-1.5">Actions taken anywhere in the world regarding this ingredient, each with its jurisdiction.</p>
            {data.actions.length > 0 ? (
              <div className="mt-5 space-y-5">
                {data.actions.map((a) => (
                  <ActionCard key={a.id} action={a} />
                ))}
              </div>
            ) : (
              <div className="mt-5">
                <InsufficientInfo date={data.retrieved_at} />
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="card px-6 py-6">
            <h3 className="font-display text-lg font-bold">Also known as</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {data.synonyms.length > 0 ? (
                data.synonyms.map((s) => (
                  <span key={s.synonym} className="chip bg-surface-sunken text-ink-700">{s.synonym}</span>
                ))
              ) : (
                <p className="text-sm text-ink-600">No synonyms recorded.</p>
              )}
            </div>
            {data.identifiers.length > 0 && (
              <div className="mt-5 space-y-1.5">
                {data.identifiers.map((idf) => (
                  <div key={`${idf.system}-${idf.value}`} className="flex justify-between rounded-xl bg-surface px-3.5 py-2 text-xs">
                    <span className="font-semibold text-ink-800">{idf.system}</span>
                    <span className="font-mono text-ink-700">{idf.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card px-6 py-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold">
              <Link2 className="h-5 w-5 text-verify-600" /> Found in (verified products)
            </h3>
            {data.present_in.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {data.present_in.map((prod) => (
                  <li key={prod.id}>
                    <Link to={`/product/${prod.slug}`} className="block rounded-xl bg-surface px-3.5 py-2.5 text-sm font-semibold text-verify-800 hover:bg-verify-50 transition">
                      {prod.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="prose-ts mt-2 text-sm">Not yet linked to a product in our verified database.</p>
            )}
          </div>

          <div className="card border-status-safety/25 px-6 py-6">
            <h3 className="font-display text-lg font-bold text-status-safety">Limitations</h3>
            <p className="prose-ts mt-2 text-sm">{data.limitation}</p>
          </div>

          <div className="card px-6 py-6">
            <h3 className="font-display text-lg font-bold">Sources</h3>
            <ul className="mt-3 space-y-2">
              {[...new Set(data.actions.map((a) => a.source.code))].map((code) => {
                const src = data.actions.find((a) => a.source.code === code)!.source;
                return (
                  <li key={code}>
                    <a href={src.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs font-semibold text-verify-800 hover:underline">
                      {code} — {src.title} <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
