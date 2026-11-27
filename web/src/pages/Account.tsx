import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, Flag, Inbox, LogOut, Send, User as UserIcon } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { EmptyState, LoadingState } from '../components/States';

type SavedRow = { id: number; slug: string; name: string; description: string | null; category_name: string; saved_at: string };
type SubRow = { id: number; submission_type: string; payload_json: string; status: string; created_at: string; resolution_note: string | null };

export function AccountPage() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState<SavedRow[] | null>(null);
  const [subs, setSubs] = useState<SubRow[] | null>(null);
  const [form, setForm] = useState({ submission_type: 'product_correction', product: '', note: '' });
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
    if (user) {
      api.get<{ saved: SavedRow[] }>('/me/saved').then((r) => setSaved(r.saved)).catch(() => setSaved([]));
      api.get<{ submissions: SubRow[] }>('/me/submissions').then((r) => setSubs(r.submissions)).catch(() => setSubs([]));
    }
  }, [user, loading, navigate]);

  if (loading || !user) return <div className="container-x py-16"><LoadingState label="Loading your account…" /></div>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/submissions', {
      submission_type: form.submission_type,
      payload: { product: form.product, note: form.note },
    });
    setSent(true);
    setForm({ submission_type: 'product_correction', product: '', note: '' });
    const r = await api.get<{ submissions: SubRow[] }>('/me/submissions');
    setSubs(r.submissions);
    window.setTimeout(() => setSent(false), 3000);
  };

  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-verify-100 text-verify-800">
            <UserIcon className="h-7 w-7" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold">{user.displayName ?? 'TruthScan member'}</h1>
            <p className="text-sm text-ink-600">{user.email} · role: <strong className="capitalize">{user.role}</strong></p>
          </div>
        </div>
        <button
          className="btn-ghost px-5 py-2.5 text-sm"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {/* saved products */}
        <section>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Bookmark className="h-5 w-5 text-verify-600" /> Saved products
          </h2>
          <div className="mt-4 space-y-3">
            {saved === null && <LoadingState />}
            {saved?.length === 0 && (
              <EmptyState
                icon={<Bookmark className="h-6 w-6" />}
                title="Nothing saved yet"
                hint={<>Open any product report and press “Save product”. <Link className="link-ts" to="/search">Browse products →</Link></>}
              />
            )}
            {saved?.map((s) => (
              <div key={s.id} className="card flex items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <Link to={`/product/${s.slug}`} className="font-semibold text-ink-900 hover:text-verify-700 transition">
                    {s.name}
                  </Link>
                  <p className="text-xs text-ink-600">{s.category_name} · saved {s.saved_at.slice(0, 10)}</p>
                </div>
                <button
                  className="btn-ghost shrink-0 px-3.5 py-2 text-xs"
                  onClick={async () => {
                    await api.delete(`/me/saved/${s.slug}`);
                    setSaved((prev) => prev!.filter((x) => x.id !== s.id));
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* correction form */}
        <section>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Flag className="h-5 w-5 text-saffron-600" /> Report a correction or tip
          </h2>
          <form onSubmit={submit} className="card mt-4 space-y-4 px-6 py-6">
            <div>
              <label className="label" htmlFor="stype">Submission type</label>
              <select
                id="stype"
                className="input"
                value={form.submission_type}
                onChange={(e) => setForm({ ...form, submission_type: e.target.value })}
              >
                <option value="product_correction">Product correction</option>
                <option value="new_product">Suggest a product to add</option>
                <option value="source_tip">Point us to a source/document</option>
                <option value="feedback">General feedback</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="sprod">Product (name or slug, if relevant)</label>
              <input id="sprod" className="input" value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} placeholder="e.g. maggi-2-minute-noodles" />
            </div>
            <div>
              <label className="label" htmlFor="snote">Details</label>
              <textarea
                id="snote"
                className="input min-h-[7rem]"
                required
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Describe the issue or suggestion. Include a source link if you have one — it speeds up verification."
              />
            </div>
            <button className="btn-primary w-full py-3 text-sm">
              <Send className="h-4 w-4" /> Submit for review
            </button>
            {sent && <p className="rounded-xl bg-verify-50 px-4 py-2.5 text-sm font-medium text-verify-800">Thank you — your submission is in the review queue.</p>}
            <p className="text-[11px] leading-relaxed text-ink-600">
              Submissions are reviewed by the TruthScan verification team and published only with supporting evidence.
            </p>
          </form>
        </section>
      </div>

      {/* submissions history */}
      <section className="mt-12">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold">
          <Inbox className="h-5 w-5 text-verify-600" /> Your submissions
        </h2>
        <div className="mt-4 space-y-3">
          {subs === null && <LoadingState />}
          {subs?.length === 0 && <EmptyState title="No submissions yet" />}
          {subs?.map((s) => (
            <div key={s.id} className="card px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip bg-surface-sunken text-ink-700">{s.submission_type.replace(/_/g, ' ')}</span>
                <span
                  className={`chip ${
                    s.status === 'accepted' ? 'bg-verify-100 text-verify-800'
                      : s.status === 'rejected' ? 'bg-status-safety/10 text-status-safety'
                      : 'bg-status-quality/10 text-status-quality'
                  }`}
                >
                  {s.status}
                </span>
                <span className="ml-auto text-xs text-ink-600">{s.created_at.slice(0, 10)}</span>
              </div>
              <p className="prose-ts mt-2 text-xs">{s.payload_json}</p>
              {s.resolution_note && <p className="mt-2 rounded-xl bg-surface px-4 py-2 text-xs italic text-ink-700">Reviewer: {s.resolution_note}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
