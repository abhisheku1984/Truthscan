import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, Barcode, Bookmark, BookmarkCheck, Building2, CalendarDays, CheckCircle2,
  CircleHelp, FileSearch, Flag, Globe2, Layers, Package, Scale, Share2, ShieldAlert, Sparkles,
} from 'lucide-react';
import { api, type ProductReport } from '../lib/api';
import { ActionCard } from '../components/ActionCard';
import { ErrorState, InsufficientInfo, LoadingState } from '../components/States';
import { VerificationChip } from '../components/Chips';
import { useAuth } from '../lib/auth';

function CompletenessRing({ score }: { score: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <svg width="112" height="112" viewBox="0 0 112 112" className="-rotate-90">
      <circle cx="56" cy="56" r={r} fill="none" stroke="#DDE8E2" strokeWidth="10" />
      <circle
        cx="56" cy="56" r={r} fill="none"
        stroke={score >= 70 ? '#0E7C5A' : score >= 40 ? '#B7791F' : '#B4232B'}
        strokeWidth="10" strokeLinecap="round"
        strokeDasharray={`${(score / 100) * c} ${c}`}
      />
      <text x="56" y="62" textAnchor="middle" className="rotate-90 origin-center font-display text-2xl font-extrabold fill-ink-900">
        {score}%
      </text>
    </svg>
  );
}

export function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [report, setReport] = useState<ProductReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setReport(null);
    setError(null);
    api
      .get<ProductReport>(`/products/${slug}`)
      .then(setReport)
      .catch((e) => setError(e.message));
    window.scrollTo(0, 0);
  }, [slug]);

  if (error) return <div className="container-x py-16"><ErrorState message={error} onRetry={() => navigate(0)} /></div>;
  if (!report) return <div className="container-x py-16"><LoadingState label="Assembling verified evidence…" /></div>;

  const p = report.product;
  const categoryTint: Record<string, string> = {
    food: 'bg-verify-50 text-verify-700',
    medicine: 'bg-saffron-50 text-saffron-700',
    cosmetics: 'bg-violet-50 text-violet-700',
    supplements: 'bg-emerald-50 text-emerald-700',
  };

  // country-wise grouping across product + ingredient actions
  const allActions = [
    ...report.product_actions.map((a) => ({ action: a, scope: 'product' as const, ingredient: null as string | null })),
    ...report.ingredient_actions.flatMap((g) => g.actions.map((a) => ({ action: a, scope: 'ingredient' as const, ingredient: g.ingredient.name }))),
  ];
  const byCountry = new Map<string, typeof allActions>();
  for (const item of allActions) {
    const key = item.action.jurisdiction;
    if (!byCountry.has(key)) byCountry.set(key, []);
    byCountry.get(key)!.push(item);
  }
  const countryName = (code: string) =>
    ({ IN: 'India', US: 'United States', EU: 'European Union', SG: 'Singapore', HK: 'Hong Kong', GLOBAL: 'Global / WHO-level' })[code] ?? code;

  const hasAnyFinding = report.product_actions.length > 0 || report.ingredient_actions.some((g) => g.actions.length > 0);

  const save = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (saved) {
        await api.delete(`/me/saved/${p.slug}`);
        setSaved(false);
        setToast('Removed from your saved products');
      } else {
        await api.post('/me/saved', { product_slug: p.slug });
        setSaved(true);
        setToast('Saved to your list');
      }
    } catch {
      setToast('Could not update saved list');
    }
    window.setTimeout(() => setToast(null), 2600);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToast('Report link copied');
    } catch {
      setToast('Copy failed — share the URL from your address bar');
    }
    window.setTimeout(() => setToast(null), 2600);
  };

  return (
    <div className="container-x py-10">
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink-900 px-6 py-3 text-sm font-semibold text-white shadow-lift animate-rise">
          {toast}
        </div>
      )}

      <button onClick={() => navigate(-1)} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-600 hover:text-verify-700 transition">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* ── HEADER ───────────────────────────────────────────── */}
      <header className="card overflow-hidden">
        <div className="hero-mesh px-6 py-8 sm:px-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`chip ${categoryTint[p.category.slug] ?? 'bg-ink-900/5 text-ink-700'}`}>{p.category.name}</span>
                <VerificationChip status={p.verification_status} />
                {p.verification_date && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-600">
                    <CalendarDays className="h-3.5 w-3.5" /> Verified {p.verification_date}
                  </span>
                )}
              </div>
              <h1 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight sm:text-[2.6rem]">{p.name}</h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink-700">
                {p.brand && (
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-verify-600" /> <strong>{p.brand.name}</strong>
                  </span>
                )}
                {p.manufacturer && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-verify-600" /> {p.manufacturer.name}
                  </span>
                )}
              </div>
              {p.description && <p className="prose-ts mt-3 max-w-3xl">{p.description}</p>}

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button className={saved ? 'btn-primary px-5 py-2.5 text-sm' : 'btn-ghost px-5 py-2.5 text-sm'} onClick={save}>
                  {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  {saved ? 'Saved' : 'Save product'}
                </button>
                <button className="btn-ghost px-5 py-2.5 text-sm" onClick={share}>
                  <Share2 className="h-4 w-4" /> Share
                </button>
                <Link to={`/compare?slugs=${p.slug}`} className="btn-ghost px-5 py-2.5 text-sm">
                  <Scale className="h-4 w-4" /> Compare
                </Link>
                <a
                  className="btn-ghost px-5 py-2.5 text-sm"
                  href={`#/`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/login?next=/account`);
                    setToast('Sign in, then use “Report a correction” from your account');
                  }}
                >
                  <Flag className="h-4 w-4" /> Report a correction
                </a>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-center gap-3 rounded-3xl bg-white/80 px-8 py-6 shadow-card">
              <CompletenessRing score={report.completeness.score} />
              <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Data completeness</p>
              <div className="w-full space-y-1.5">
                {report.completeness.breakdown.map((b) => (
                  <div key={b.key} className="flex items-center justify-between gap-3 text-[11px]">
                    <span className="capitalize text-ink-700">{b.key.replace(/_/g, ' ')}</span>
                    {b.complete ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-verify-600" />
                    ) : (
                      <CircleHelp className="h-3.5 w-3.5 text-ink-600/40" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* summary strip */}
        <div className="grid grid-cols-2 divide-line border-t border-line sm:grid-cols-4 sm:divide-x">
          {[
            { icon: ShieldAlert, label: 'Product-scope findings', value: String(report.product_actions.length) },
            { icon: Layers, label: 'Ingredient alerts', value: String(report.ingredient_actions.reduce((n, g) => n + g.actions.length, 0)) },
            { icon: Package, label: 'Variants recorded', value: String(report.variants.length) },
            { icon: Globe2, label: 'Countries covered', value: String(byCountry.size || 1) },
          ].map((s) => (
            <div key={s.label} className="px-6 py-5">
              <s.icon className="h-5 w-5 text-verify-600" />
              <p className="mt-2 stat-num text-2xl">{s.value}</p>
              <p className="text-xs font-medium text-ink-600">{s.label}</p>
            </div>
          ))}
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-8">
          {/* ── REGULATORY ACTIONS (product scope) ───────────── */}
          <section>
            <SectionTitle icon={ShieldAlert} title="Product-specific regulatory actions" subtitle="Actions taken against this product itself — with jurisdiction, scope and evidence." />
            {report.product_actions.length > 0 ? (
              <div className="mt-5 space-y-5">
                {report.product_actions.map((a) => (
                  <ActionCard key={a.id} action={a} />
                ))}
              </div>
            ) : (
              <div className="mt-5">
                <InsufficientInfo date={report.retrieved_at} />
              </div>
            )}
          </section>

          {/* ── INGREDIENTS ──────────────────────────────────── */}
          <section>
            <SectionTitle icon={FileSearch} title="Ingredients & what they mean" subtitle="Transcribed label data plus plain-language explanations. Pending links are marked as pending." />
            <div className="mt-5 space-y-5">
              {report.variants.map((v: any) => (
                <div key={v.id} className="card px-6 py-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display font-bold">{v.name}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-600">
                      {v.net_quantity && <span className="rounded-full bg-surface-sunken px-2.5 py-1 font-medium">{v.net_quantity}</span>}
                      {v.form && <span className="rounded-full bg-surface-sunken px-2.5 py-1 font-medium">{v.form}</span>}
                      {v.barcodes?.map((b: any) => (
                        <span key={b.code} className="inline-flex items-center gap-1 rounded-full bg-verify-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-verify-800">
                          <Barcode className="h-3 w-3" /> {b.code}
                        </span>
                      ))}
                    </div>
                  </div>

                  {v.ingredients_label_text ? (
                    <div className="mt-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Label transcription</p>
                      <p className="prose-ts mt-2 rounded-xl bg-surface px-4 py-3 text-[13px]">{v.ingredients_label_text}</p>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-dashed border-line px-4 py-3 text-xs text-ink-600">
                      Full ingredient label transcription is pending verification for this variant.
                    </div>
                  )}

                  {v.ingredient_links?.length > 0 && (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Linked ingredients (verified records)</p>
                      {v.ingredient_links.map((l: any) => (
                        <div key={l.ingredient_id} className="rounded-xl border border-line px-4 py-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link to={`/ingredient/${l.slug}`} className="font-semibold text-verify-800 hover:underline">
                              {l.name}
                            </Link>
                            {l.e_number && <span className="chip bg-surface-sunken text-ink-700">{l.e_number}</span>}
                            {l.function && <span className="text-xs text-ink-600">— {l.function}</span>}
                            <span
                              className={`chip ml-auto ${
                                l.evidence_strength === 'pending'
                                  ? 'bg-status-quality/10 text-status-quality'
                                  : 'bg-verify-50 text-verify-700'
                              }`}
                              title={
                                l.evidence_strength === 'pending'
                                  ? 'Typical/expected composition — label verification pending'
                                  : 'Verified link'
                              }
                            >
                              {l.evidence_strength === 'pending' ? 'Pending label check' : `${l.evidence_strength} link`}
                            </span>
                          </div>
                          {l.plain_summary && <p className="prose-ts mt-2 text-[13px]">{l.plain_summary}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* ── INGREDIENT-LEVEL ACTIONS ─────────────────────── */}
          {report.ingredient_actions.length > 0 && (
            <section>
              <SectionTitle
                icon={Layers}
                title="Ingredient-level regulatory evidence"
                subtitle="Actions on ingredients found in this product. These are NOT automatically product findings — read the scope."
              />
              <div className="mt-5 space-y-6">
                {report.ingredient_actions.map((g) => (
                  <div key={g.ingredient.id}>
                    <div className="card flex items-center justify-between gap-3 border-l-4 border-l-saffron-400 px-5 py-4">
                      <div>
                        <Link to={`/ingredient/${g.ingredient.slug}`} className="font-display font-bold text-ink-900 hover:text-verify-700">
                          {g.ingredient.name}
                        </Link>
                        <p className="prose-ts text-xs">{g.ingredient.plain_summary?.slice(0, 180)}…</p>
                      </div>
                      <span className="chip shrink-0 bg-saffron-50 text-saffron-700">{g.actions.length} action{g.actions.length > 1 ? 's' : ''}</span>
                    </div>
                    <div className="mt-4 space-y-5">
                      {g.actions.map((a) => (
                        <ActionCard key={`${g.ingredient.id}-${a.id}`} action={a} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* ── SIDEBAR ───────────────────────────────────────── */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {/* country-wise */}
          <div className="card px-6 py-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold">
              <Globe2 className="h-5 w-5 text-verify-600" /> Country-wise picture
            </h3>
            <div className="mt-4 space-y-4">
              {byCountry.size === 0 && (
                <p className="prose-ts text-sm">No verified regulatory action recorded in any of our sources for this product or its linked ingredients as of {report.retrieved_at}.</p>
              )}
              {[...byCountry.entries()].map(([code, items]) => (
                <div key={code} className="rounded-2xl border border-line px-4 py-3.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-600">{countryName(code)}</p>
                  <ul className="mt-2 space-y-2">
                    {items.map(({ action, ingredient }) => (
                      <li key={`${action.id}-${ingredient ?? 'p'}`} className="text-[13px] leading-snug">
                        <span
                          className={`chip mr-1.5 align-middle ${
                            action.action_type === 'ban' ? 'bg-status-ban/10 text-status-ban'
                              : action.action_type === 'recall' ? 'bg-status-recall/10 text-status-recall'
                              : action.action_type === 'advisory' ? 'bg-status-advisory/10 text-status-advisory'
                              : 'bg-ink-900/8 text-ink-700'
                          }`}
                        >
                          {action.action_type.replace(/_/g, ' ')}
                        </span>
                        {action.title}
                        {ingredient && <em className="block text-[11px] text-ink-600">via ingredient: {ingredient}</em>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {p.category.slug === 'medicine' && !byCountry.has('IN') && byCountry.size > 0 && (
                <div className="rounded-2xl border border-saffron-200 bg-saffron-50 px-4 py-3 text-[12px] leading-relaxed text-saffron-800">
                  <strong>India:</strong> no ban or restriction on this product is recorded in our Indian sources as of {report.retrieved_at}.
                  Foreign actions do not automatically apply in India — and their absence here is not a safety endorsement.
                </div>
              )}
            </div>
          </div>

          {/* limitations */}
          <div className="card border-status-safety/25 px-6 py-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-status-safety">
              <AlertTriangle className="h-5 w-5" /> Important limitations
            </h3>
            <ul className="mt-3 space-y-2.5">
              {report.limitations.map((l, i) => (
                <li key={i} className="flex items-start gap-2 text-[13px] leading-relaxed text-ink-800">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-status-safety/60" />
                  {l}
                </li>
              ))}
            </ul>
            {p.category.slug === 'medicine' && (
              <div className="mt-4 rounded-xl bg-status-safety/5 px-4 py-3 text-[12px] font-medium leading-relaxed text-status-safety">
                Never start, stop or change a medicine on the basis of this page. Consult a qualified doctor or pharmacist.
              </div>
            )}
          </div>

          {/* match confidence */}
          <div className="card px-6 py-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold">
              <Barcode className="h-5 w-5 text-verify-600" /> Match confidence
            </h3>
            <p className="prose-ts mt-2 text-sm">
              Product identity is matched against our verified database. Verified barcodes give the strongest match.
            </p>
            <div className="mt-3 space-y-1.5">
              {report.completeness.breakdown.filter((b) => ['barcode', 'identity', 'verification'].includes(b.key)).map((b) => (
                <div key={b.key} className="flex items-center justify-between rounded-xl bg-surface px-3.5 py-2 text-xs">
                  <span className="capitalize font-medium text-ink-800">{b.key}</span>
                  <span className={b.complete ? 'font-bold text-verify-700' : 'text-ink-600'}>{b.complete ? 'verified' : 'not verified'}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-600">
              A barcode proves which pack you hold — never that the product is safe or authentic.
            </p>
          </div>

          {/* sources */}
          <div className="card px-6 py-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold">
              <CalendarDays className="h-5 w-5 text-verify-600" /> Source register used
            </h3>
            <ul className="mt-3 space-y-2">
              {[...new Set(allActions.map((x) => x.action.source.code))].map((code) => {
                const src = allActions.find((x) => x.action.source.code === code)!.action.source;
                return (
                  <li key={code} className="rounded-xl bg-surface px-3.5 py-2.5 text-xs">
                    <a href={src.url} target="_blank" rel="noreferrer" className="font-semibold text-verify-800 hover:underline">
                      {code} — {src.title}
                    </a>
                  </li>
                );
              })}
              <li className="rounded-xl bg-surface px-3.5 py-2.5 text-xs">
                <Link to="/sources" className="font-semibold text-verify-800 hover:underline">
                  Full source register &amp; evidence policy →
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, subtitle }: { icon: typeof ShieldAlert; title: string; subtitle: string }) {
  return (
    <div>
      <h2 className="flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight">
        <Icon className="h-6 w-6 text-verify-600" /> {title}
      </h2>
      <p className="prose-ts mt-1.5">{subtitle}</p>
    </div>
  );
}
