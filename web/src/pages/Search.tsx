import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Beaker, Filter, Leaf, Pill, Sparkles, Utensils } from 'lucide-react';
import { SearchBar } from '../components/SearchBar';
import { api, type SearchResponse } from '../lib/api';
import { LoadingState, NotFoundState } from '../components/States';

const CATS = [
  { slug: '', label: 'All', icon: Filter },
  { slug: 'food', label: 'Food & Beverages', icon: Utensils },
  { slug: 'medicine', label: 'Medicines', icon: Pill },
  { slug: 'cosmetics', label: 'Cosmetics', icon: Sparkles },
  { slug: 'supplements', label: 'Supplements', icon: Leaf },
];

function HitCard({ hit }: { hit: SearchResponse['exact'][number] }) {
  return (
    <Link
      to={`/product/${hit.slug}`}
      className="card group flex items-center justify-between gap-4 px-6 py-5 transition hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="min-w-0">
        <h3 className="truncate font-display text-lg font-bold group-hover:text-verify-700 transition">{hit.title}</h3>
        <p className="truncate text-sm text-ink-600">{hit.subtitle}</p>
        {hit.snippet && <p className="prose-ts mt-1 line-clamp-2 text-xs">{hit.snippet}</p>}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <span className={`chip ${hit.match === 'exact' ? 'bg-verify-100 text-verify-800' : 'bg-saffron-50 text-saffron-700'}`}>
          {hit.match === 'exact' ? 'Exact match' : 'Possible match'}
        </span>
        {hit.category && <span className="text-xs font-medium text-ink-600">{hit.category}</span>}
      </div>
    </Link>
  );
}

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q && !category) {
      setData(null);
      return;
    }
    setLoading(true);
    const query = `/search?q=${encodeURIComponent(q)}${category ? `&category=${category}` : ''}`;
    api
      .get<SearchResponse>(query)
      .then(setData)
      .finally(() => setLoading(false));
  }, [q, category]);

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(params);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setParams(next);
  };

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {q ? <>Results for “{q}”</> : category ? 'Browse the verified database' : 'Search verified product intelligence'}
        </h1>
        <p className="prose-ts mt-2">
          Exact matches are shown separately from possible matches — and we never guess when data is missing.
        </p>
        <div className="mt-6">
          <SearchBar />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {CATS.map((c) => (
          <button
            key={c.slug}
            onClick={() => setCategory(c.slug)}
            className={`btn px-5 py-2.5 text-sm ${
              category === c.slug ? 'bg-ink-900 text-white' : 'border border-line bg-white text-ink-800 hover:border-verify-400'
            }`}
          >
            <c.icon className="h-4 w-4" /> {c.label}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-3xl">
        {loading && <LoadingState label="Searching verified records…" />}

        {!loading && !data && (
          <div className="card px-8 py-12 text-center">
            <Beaker className="mx-auto h-10 w-10 text-verify-500" />
            <h2 className="mt-4 font-display text-xl font-bold">Start with a name, brand, barcode or ingredient</h2>
            <p className="prose-ts mx-auto mt-2 max-w-md">
              Everything shown here comes from our verified database — coverage is intentionally limited and honestly labelled.
            </p>
          </div>
        )}

        {!loading && data && data.exact.length === 0 && data.possible.length === 0 && data.ingredient_hits.length === 0 && (
          <NotFoundState query={q || category} />
        )}

        {!loading && data && (
          <>
            {data.exact.length > 0 && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-verify-700">Exact matches</h2>
                <div className="mt-4 space-y-4">
                  {data.exact.map((h) => (
                    <HitCard key={`${h.type}-${h.slug}`} hit={h} />
                  ))}
                </div>
              </section>
            )}
            {data.possible.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-saffron-600">Possible matches</h2>
                <div className="mt-4 space-y-4">
                  {data.possible.map((h) => (
                    <HitCard key={`${h.type}-${h.slug}`} hit={h} />
                  ))}
                </div>
              </section>
            )}
            {data.ingredient_hits.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-ink-600">Ingredients</h2>
                <div className="mt-4 space-y-3">
                  {data.ingredient_hits.map((ing) => (
                    <Link key={ing.slug} to={`/ingredient/${ing.slug}`} className="card block px-6 py-4 hover:shadow-lift transition">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-display font-bold">{ing.name}</h3>
                        <span className="chip bg-surface-sunken text-ink-700">
                          {ing.e_number ?? ing.ins_number ?? ing.kind.replace(/_/g, ' ')}
                        </span>
                      </div>
                      {ing.plain_summary && <p className="prose-ts mt-1 line-clamp-2 text-xs">{ing.plain_summary}</p>}
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
