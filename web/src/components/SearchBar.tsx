import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Search, Upload, Loader2 } from 'lucide-react';
import { api, type SearchResponse } from '../lib/api';

export function SearchBar({ large = false, autoFocus = false }: { large?: boolean; autoFocus?: boolean }) {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [suggest, setSuggest] = useState<SearchResponse | null>(null);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const boxRef = useRef<HTMLDivElement>(null);
  const debounce = useRef<number>();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const onChange = (value: string) => {
    setQ(value);
    window.clearTimeout(debounce.current);
    if (value.trim().length < 2) {
      setSuggest(null);
      return;
    }
    debounce.current = window.setTimeout(async () => {
      setBusy(true);
      try {
        const r = await api.get<SearchResponse>(`/search?q=${encodeURIComponent(value.trim())}`);
        setSuggest(r);
        setOpen(true);
      } finally {
        setBusy(false);
      }
    }, 220);
  };

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!q.trim()) return;
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const hits = suggest ? [...suggest.exact, ...suggest.possible].slice(0, 7) : [];

  return (
    <div ref={boxRef} className="relative w-full">
      <form onSubmit={submit} className="relative">
        <div
          className={`flex items-center gap-2 rounded-2xl border border-line bg-white p-1.5 shadow-lift transition focus-within:border-verify-500 focus-within:shadow-glow ${
            large ? 'sm:rounded-3xl' : ''
          }`}
        >
          <Search className="ml-2.5 h-5 w-5 shrink-0 text-ink-600/60" />
          <input
            value={q}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => suggest && setOpen(true)}
            placeholder="Search a product, brand, barcode or ingredient…"
            aria-label="Search products"
            autoFocus={autoFocus}
            className={`w-full border-0 bg-transparent text-ink-900 placeholder:text-ink-600/50 focus:outline-none ${
              large ? 'py-3 text-base sm:text-lg' : 'py-2.5 text-[15px]'
            }`}
          />
          {busy && <Loader2 className="h-4 w-4 animate-spin text-verify-600" />}
          <button type="submit" className={`btn-primary shrink-0 ${large ? 'px-6 py-3 text-base' : 'px-5 py-2.5 text-sm'}`}>
            Search
          </button>
        </div>
      </form>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button className="btn-ghost px-4 py-2 text-xs sm:text-sm" onClick={() => go('/scan')}>
          <Camera className="h-4 w-4" /> Scan barcode
        </button>
        <button className="btn-ghost px-4 py-2 text-xs sm:text-sm" onClick={() => go('/upload')}>
          <Upload className="h-4 w-4" /> Upload product photo
        </button>
      </div>

      {open && suggest && (
        <div className="absolute left-0 right-0 top-[4.4rem] z-30 overflow-hidden rounded-2xl border border-line bg-white shadow-lift animate-fade">
          {hits.length === 0 && suggest.ingredient_hits.length === 0 && (
            <div className="px-5 py-4 text-sm text-ink-600">
              No verified match yet. Press Search to see the full-page result and coverage notes.
            </div>
          )}
          {hits.map((hit) => (
            <button
              key={`${hit.type}-${hit.slug}`}
              className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition hover:bg-surface"
              onClick={() => go(hit.type === 'ingredient' ? `/ingredient/${hit.slug}` : `/product/${hit.slug}`)}
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold text-ink-900">{hit.title}</span>
                <span className="block truncate text-xs text-ink-600">{hit.subtitle}</span>
              </span>
              <span className="shrink-0 rounded-full bg-verify-50 px-2.5 py-1 text-[11px] font-bold text-verify-700">
                {hit.match === 'exact' ? 'Exact' : 'Possible'} · {hit.category ?? '—'}
              </span>
            </button>
          ))}
          {suggest.ingredient_hits.slice(0, 3).map((ing) => (
            <button
              key={`ing-${ing.slug}`}
              className="flex w-full items-center justify-between gap-3 border-t border-line px-5 py-3 text-left transition hover:bg-surface"
              onClick={() => go(`/ingredient/${ing.slug}`)}
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold text-ink-900">{ing.name}</span>
                <span className="block truncate text-xs text-ink-600">Ingredient{ing.e_number ? ` · ${ing.e_number}` : ''}</span>
              </span>
              <span className="shrink-0 rounded-full bg-saffron-50 px-2.5 py-1 text-[11px] font-bold text-saffron-700">Ingredient</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
