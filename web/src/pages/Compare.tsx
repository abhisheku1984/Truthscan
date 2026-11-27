import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { SearchBar } from '../components/SearchBar';
import { api } from '../lib/api';
import { EmptyState, ErrorState, LoadingState } from '../components/States';

type CompareResponse = {
  products: { slug: string; name: string; category: { name: string } }[];
  rows: { key: string; label: string; values: string[] }[];
  note: string;
};

export function ComparePage() {
  const [params, setParams] = useSearchParams();
  const slugs = (params.get('slugs') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const [data, setData] = useState<CompareResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (slugs.length < 2) {
      setData(null);
      return;
    }
    setLoading(true);
    setError(null);
    api
      .get<CompareResponse>(`/compare?slugs=${slugs.join(',')}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const remove = (slug: string) => {
    const next = new URLSearchParams(params);
    next.set('slugs', slugs.filter((s) => s !== slug).join(','));
    setParams(next);
  };

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Compare verified attributes</h1>
        <p className="prose-ts mt-2">
          Side-by-side facts only. Missing data stays missing — TruthScan never fills gaps to make a comparison look complete.
        </p>
      </div>

      <div className="mx-auto mt-8 max-w-2xl">
        <SearchBar />
        <p className="mt-3 text-center text-xs text-ink-600">
          Tip: open any product report and press “Compare” to add it here. You can compare up to 4 products.
        </p>
      </div>

      {slugs.length > 0 && (
        <div className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
          {slugs.map((s) => (
            <span key={s} className="chip bg-ink-900 text-white">
              {s}
              <button onClick={() => remove(s)} aria-label={`Remove ${s}`}>
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="mx-auto mt-10 max-w-4xl">
        {loading && <LoadingState label="Comparing verified records…" />}
        {error && <ErrorState message={error} />}

        {!loading && !error && slugs.length < 2 && (
          <EmptyState
            icon={<Scale className="h-6 w-6" />}
            title="Add at least two products"
            hint={
              <>
                Use the product pages to add products to the comparison, or search above. Try comparing{' '}
                <Link className="link-ts" to="/compare?slugs=crocin-advance,dolo-650">Crocin Advance vs Dolo 650</Link>.
              </>
            }
          />
        )}

        {!loading && !error && data && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-surface">
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-ink-600">Attribute</th>
                    {data.products.map((p) => (
                      <th key={p.slug} className="px-6 py-4">
                        <Link to={`/product/${p.slug}`} className="font-display text-base font-bold hover:text-verify-700 transition">
                          {p.name}
                        </Link>
                        <p className="text-xs font-medium text-ink-600">{p.category.name}</p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row, i) => (
                    <tr key={row.key} className={i % 2 ? 'bg-surface/50' : ''}>
                      <td className="px-6 py-4 font-semibold text-ink-800">{row.label}</td>
                      {row.values.map((v, j) => (
                        <td key={j} className="px-6 py-4 text-ink-700">
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-line bg-surface px-6 py-4 text-xs text-ink-600">{data.note}</div>
          </div>
        )}
      </div>
    </div>
  );
}
