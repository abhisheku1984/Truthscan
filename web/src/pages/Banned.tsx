import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertOctagon, ArrowRight, Clock, ExternalLink, Flame, Globe2, History, ShieldAlert, ShieldCheck, Siren } from 'lucide-react';
import { api, type ShapedAction } from '../lib/api';
import { ActionChip, JurisdictionChip, ScopeChip, StatusChip } from '../components/Chips';
import { LoadingState } from '../components/States';

type FlaggedItem = ShapedAction & {
  linked_products: { slug: string; name: string; category_name: string }[];
  linked_ingredients: { slug: string; name: string }[];
  is_current: boolean;
};

type FlaggedResponse = {
  actions: FlaggedItem[];
  products_ever_flagged: { slug: string; name: string; category_name: string; description: string | null; hard_action_count: number }[];
  counts: { total_actions: number; current: number; historic: number; products_ever_flagged: number };
  note: string;
  retrieved_at: string;
};

function FlaggedCard({ item }: { item: FlaggedItem }) {
  return (
    <article className={`card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift ${item.is_current ? 'border-l-[5px] border-l-status-ban' : 'border-l-[5px] border-l-status-restriction'}`}>
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-6 py-3.5">
        <ActionChip type={item.action_type} />
        <JurisdictionChip jurisdiction={item.jurisdiction} />
        <ScopeChip scope={item.scope_level} />
        {!item.is_current && <StatusChip status={item.status} />}
        <span className="ml-auto text-xs font-semibold text-ink-600">{item.regulator}</span>
      </div>
      <div className="px-6 py-5">
        <h3 className="font-display text-lg font-bold leading-snug">{item.title}</h3>
        <p className="prose-ts mt-2">{item.summary}</p>

        {(item.linked_products.length > 0 || item.linked_ingredients.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-600">Applies to</span>
            {item.linked_products.map((p) => (
              <Link key={p.slug} to={`/product/${p.slug}`} className="chip bg-verify-50 text-verify-800 ring-1 ring-verify-200 hover:bg-verify-100 transition">
                {p.name} <ArrowRight className="h-3 w-3" />
              </Link>
            ))}
            {item.linked_ingredients.map((i) => (
              <Link key={i.slug} to={`/ingredient/${i.slug}`} className="chip bg-saffron-50 text-saffron-800 ring-1 ring-saffron-200 hover:bg-saffron-100 transition">
                ingredient: {i.name}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-600">
          {item.published_date && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {item.published_date}</span>}
          <a href={item.source.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 link-ts">
            {item.source.code} source <ExternalLink className="h-3 w-3" />
          </a>
          {item.event_group && <span className="rounded-full bg-ink-900/5 px-2 py-0.5">event: {item.event_group}</span>}
        </div>
      </div>
    </article>
  );
}

export function BannedPage() {
  const [data, setData] = useState<FlaggedResponse | null>(null);
  const [filter, setFilter] = useState<'all' | 'current' | 'historic'>('all');

  useEffect(() => {
    api.get<FlaggedResponse>('/flagged').then(setData).catch(() => undefined);
    window.scrollTo(0, 0);
  }, []);

  if (!data) return <div className="container-x py-16"><LoadingState label="Loading banned & alerted products…" /></div>;

  const items = data.actions.filter((a) => filter === 'all' || (filter === 'current' ? a.is_current : !a.is_current));

  return (
    <div>
      {/* punchy hero */}
      <section className="relative overflow-hidden bg-ink-950">
        <div className="absolute inset-0" aria-hidden>
          <div className="absolute -left-20 top-0 h-80 w-80 rounded-full bg-status-ban/30 blur-[110px]" />
          <div className="absolute right-0 top-10 h-72 w-72 rounded-full bg-saffron-500/25 blur-[100px]" />
          <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-status-recall/20 blur-[100px]" />
        </div>
        <div className="container-x relative py-16">
          <div className="max-w-3xl animate-rise">
            <span className="chip bg-status-ban/20 text-red-300 ring-1 ring-status-ban/40">
              <Siren className="h-3.5 w-3.5" /> Banned · Recalled · Withdrawn · Flagged — ever
            </span>
            <h1 className="mt-5 text-balance font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-[3.4rem]">
              Products that faced a <span className="bg-gradient-to-r from-red-400 via-saffron-300 to-saffron-400 bg-clip-text text-transparent">hard regulatory action</span>
            </h1>
            <p className="prose-ts mt-4 max-w-2xl text-verify-100/80">
              {data.note}
            </p>
          </div>

          <div className="mt-10 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              [Flame, 'Hard actions', String(data.counts.total_actions), 'ban/recall/withdrawal'],
              [AlertOctagon, 'Current', String(data.counts.current), 'still in force'],
              [History, 'Historic', String(data.counts.historic), 'resolved or set aside'],
              [ShieldAlert, 'Products', String(data.counts.products_ever_flagged), 'ever flagged'],
            ].map(([Icon, label, value, sub]) => {
              const I = Icon as typeof Flame;
              return (
                <div key={String(label)} className="rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-5">
                  <I className="h-5 w-5 text-saffron-300" />
                  <p className="mt-2 font-display text-3xl font-extrabold text-white">{String(value)}</p>
                  <p className="text-sm font-semibold text-verify-100/85">{String(label)}</p>
                  <p className="text-[11px] text-verify-100/50">{String(sub)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="container-x py-12">
        {/* filters */}
        <div className="flex flex-wrap items-center gap-2">
          {([['all', 'Everything'], ['current', 'In force now'], ['historic', 'Historic (resolved)']] as const).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`btn px-5 py-2.5 text-sm ${filter === k ? 'bg-ink-900 text-white' : 'border border-line bg-white text-ink-800 hover:border-status-ban/50'}`}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto text-xs font-medium text-ink-600">{items.length} action{items.length !== 1 ? 's' : ''}</span>
        </div>

        <div className="mt-8 space-y-6">
          {items.map((item) => (
            <FlaggedCard key={`${item.id}-${item.event_group ?? ''}`} item={item} />
          ))}
        </div>

        {/* products ever flagged */}
        <section className="mt-16">
          <h2 className="flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight">
            <ShieldAlert className="h-6 w-6 text-status-ban" /> Products ever flagged
          </h2>
          <p className="prose-ts mt-1.5">
            Products with at least one hard action in their history — including actions later resolved. Open a report for the full dated timeline.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.products_ever_flagged.map((p) => (
              <Link key={p.slug} to={`/product/${p.slug}`} className="card group px-6 py-5 transition hover:-translate-y-1 hover:shadow-lift">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="chip bg-status-quality/10 text-status-quality">{p.category_name}</span>
                    <h3 className="mt-2 truncate font-display text-lg font-bold group-hover:text-verify-700 transition">{p.name}</h3>
                  </div>
                  <span className="shrink-0 rounded-2xl bg-status-ban/10 px-3 py-1.5 font-display text-lg font-extrabold text-status-ban">
                    {p.hard_action_count}×
                  </span>
                </div>
                {p.description && <p className="prose-ts mt-2 line-clamp-2 text-xs">{p.description}</p>}
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-verify-700">
                  Open report <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* honesty footer */}
        <div className="card mt-14 flex items-start gap-4 border-verify-200 bg-verify-50/50 px-8 py-7">
          <ShieldCheck className="mt-0.5 h-7 w-7 shrink-0 text-verify-600" />
          <div>
            <h3 className="font-display text-lg font-bold">How to read this page</h3>
            <p className="prose-ts mt-2">
              Every entry above is a <strong>dated event</strong>, with its own jurisdiction and scope. A historic action
              (shown greyed) was resolved or set aside — it does not describe the product today. A recall of one batch is
              never a recall of the whole product line. And absence from this list is <strong>not</strong> a safety
              guarantee — it means no verified hard action exists in our sources as of {data.retrieved_at}.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/methodology" className="btn-dark px-5 py-2.5 text-sm">Read the methodology</Link>
              <Link to="/coverage" className="btn-ghost px-5 py-2.5 text-sm">
                <Globe2 className="h-4 w-4" /> See coverage &amp; gaps
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
