import { useEffect, useState, type ReactNode } from 'react';
import {
  Activity, AlertTriangle, Boxes, ClipboardCheck, Database, FileSearch, FlaskConical, History, Inbox,
  Layers, Package, Pencil, Plus, RefreshCw, ShieldCheck, Trash2, Users as UsersIcon, X,
} from 'lucide-react';
import { api } from '../lib/api';
import { ErrorState, LoadingState } from '../components/States';

type Row = Record<string, unknown>;

const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: Activity },
  { key: 'queue', label: 'Review queue', icon: ClipboardCheck },
  { key: 'submissions', label: 'Submissions', icon: Inbox },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'ingredients', label: 'Ingredients', icon: FlaskConical },
  { key: 'actions', label: 'Regulatory actions', icon: ShieldCheck },
  { key: 'evidence', label: 'Evidence', icon: FileSearch },
  { key: 'sources', label: 'Sources', icon: Database },
  { key: 'imports', label: 'Data imports', icon: Boxes },
  { key: 'users', label: 'Users & roles', icon: UsersIcon },
  { key: 'audit', label: 'Audit history', icon: History },
  { key: 'coverage', label: 'Coverage gaps', icon: AlertTriangle },
];

export function AdminPage() {
  const [tab, setTab] = useState('dashboard');

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Admin dashboard</h1>
          <p className="prose-ts mt-1">Verification, content management and audit — every write is logged.</p>
        </div>
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`btn shrink-0 px-4 py-2.5 text-sm ${
              tab === t.key ? 'bg-ink-900 text-white' : 'border border-line bg-white text-ink-800 hover:border-verify-400'
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'dashboard' && <DashboardSection />}
        {tab === 'queue' && <QueueSection />}
        {tab === 'submissions' && <SubmissionsSection />}
        {tab === 'products' && <ProductsSection />}
        {tab === 'ingredients' && <EntitySection entity="ingredients" title="Ingredients" columns={['id', 'name', 'slug', 'kind', 'e_number', 'verification_status']} />}
        {tab === 'actions' && <ActionsSection />}
        {tab === 'evidence' && <EntitySection entity="evidence" title="Evidence records" columns={['id', 'claim_type', 'claim_text', 'evidence_strength', 'verification_status']} />}
        {tab === 'sources' && <EntitySection entity="sources" title="Source register" columns={['id', 'register_code', 'title', 'publisher', 'jurisdiction', 'source_type']} />}
        {tab === 'imports' && <ImportsSection />}
        {tab === 'users' && <UsersSection />}
        {tab === 'audit' && <AuditSection />}
        {tab === 'coverage' && <CoverageSection />}
      </div>
    </div>
  );
}

function DashboardSection() {
  const [stats, setStats] = useState<Row | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = () => {
    setErr(null);
    api.get<Row>('/admin/stats').then(setStats).catch((e) => setErr(e.message));
  };
  useEffect(load, []);

  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!stats) return <LoadingState />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Products', stats.products], ['Regulatory actions', stats.regulatory_actions],
          ['Evidence records', stats.evidence_records], ['Open review tasks', stats.open_review_tasks],
          ['New submissions', stats.new_submissions], ['Ingredients', stats.ingredients],
          ['Sources', stats.sources], ['Users', stats.users],
        ].map(([label, value]) => (
          <div key={String(label)} className="card px-6 py-5">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-600">{String(label)}</p>
            <p className="mt-1.5 stat-num">{String(value)}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card px-6 py-6">
          <h3 className="font-display text-lg font-bold">Products by category</h3>
          <div className="mt-4 space-y-2.5">
            {(stats.by_category as Row[]).map((c) => (
              <div key={String(c.slug)} className="flex items-center justify-between rounded-xl bg-surface px-4 py-2.5 text-sm">
                <span className="font-semibold">{String(c.name)}</span>
                <span className="font-display font-bold">{String(c.n)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card px-6 py-6">
          <h3 className="font-display text-lg font-bold">By verification status</h3>
          <div className="mt-4 space-y-2.5">
            {(stats.by_verification as Row[]).map((c) => (
              <div key={String(c.verification_status)} className="flex items-center justify-between rounded-xl bg-surface px-4 py-2.5 text-sm">
                <span className="font-semibold capitalize">{String(c.verification_status).replace(/_/g, ' ')}</span>
                <span className="font-display font-bold">{String(c.n)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card px-6 py-6">
        <h3 className="flex items-center gap-2 font-display text-lg font-bold">
          <History className="h-5 w-5 text-verify-600" /> Recent activity
        </h3>
        <div className="mt-4 space-y-2">
          {(stats.recent_audit as Row[]).length === 0 && (
            <p className="text-sm text-ink-600">No admin activity yet in this database.</p>
          )}
          {(stats.recent_audit as Row[]).map((a) => (
            <div key={String(a.id)} className="flex items-center gap-3 rounded-xl bg-surface px-4 py-2.5 text-xs">
              <span className="chip bg-ink-900/8 text-ink-700">{String(a.action)}</span>
              <span className="font-semibold">{String(a.entity_type)}</span>
              <span className="text-ink-600">#{String(a.entity_id ?? '—')}</span>
              <span className="ml-auto text-ink-600">{String(a.created_at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function QueueSection() {
  const [tasks, setTasks] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = () => {
    setErr(null);
    api.get<{ tasks: Row[] }>('/admin/review-queue').then((r) => setTasks(r.tasks)).catch((e) => setErr(e.message));
  };
  useEffect(load, []);

  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!tasks) return <LoadingState />;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <h2 className="font-display text-lg font-bold">Verification queue</h2>
        <button className="btn-ghost px-4 py-2 text-xs" onClick={load}><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
      </div>
      {tasks.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-ink-600">Queue is clear — every submission has been processed.</p>
      ) : (
        <div className="divide-y divide-line">
          {tasks.map((t) => (
            <div key={String(t.id)} className="flex flex-wrap items-center gap-3 px-6 py-4">
              <span className="chip bg-surface-sunken text-ink-700">{String(t.subject_type)}</span>
              <span className="text-sm font-semibold">#{String(t.subject_id)}</span>
              <span className="text-xs text-ink-600">{String(t.notes ?? '')}</span>
              <div className="ml-auto flex items-center gap-2">
                <select
                  className="input w-auto py-1.5 text-xs"
                  value={String(t.status)}
                  onChange={async (e) => {
                    await api.patch(`/admin/review-queue/${t.id}`, { status: e.target.value });
                    load();
                  }}
                >
                  {['open', 'in_progress', 'done', 'rejected'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SubmissionsSection() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [note, setNote] = useState<Record<string, string>>({});

  const load = () => {
    setErr(null);
    api.get<{ submissions: Row[] }>('/admin/submissions').then((r) => setRows(r.submissions)).catch((e) => setErr(e.message));
  };
  useEffect(load, []);

  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!rows) return <LoadingState />;

  return (
    <div className="space-y-4">
      {rows.length === 0 && <p className="card px-6 py-10 text-center text-sm text-ink-600">No submissions yet.</p>}
      {rows.map((s) => (
        <div key={String(s.id)} className="card px-6 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip bg-surface-sunken text-ink-700">{String(s.submission_type).replace(/_/g, ' ')}</span>
            <span className={`chip ${s.status === 'accepted' ? 'bg-verify-100 text-verify-800' : s.status === 'rejected' ? 'bg-status-safety/10 text-status-safety' : 'bg-status-quality/10 text-status-quality'}`}>
              {String(s.status)}
            </span>
            <span className="text-xs text-ink-600">{String(s.user_email ?? 'anonymous')} · {String(s.created_at).slice(0, 10)}</span>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-surface px-4 py-3 text-xs text-ink-800">{String(s.payload_json)}</pre>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              className="input flex-1 py-2 text-xs"
              placeholder="Reviewer resolution note…"
              value={note[String(s.id)] ?? String(s.resolution_note ?? '')}
              onChange={(e) => setNote({ ...note, [String(s.id)]: e.target.value })}
            />
            <button
              className="btn-primary px-4 py-2 text-xs"
              onClick={async () => {
                await api.patch(`/admin/submissions/${s.id}`, { status: 'accepted', resolution_note: note[String(s.id)] || 'Accepted after review' });
                load();
              }}
            >
              Accept
            </button>
            <button
              className="btn-ghost px-4 py-2 text-xs"
              onClick={async () => {
                await api.patch(`/admin/submissions/${s.id}`, { status: 'rejected', resolution_note: note[String(s.id)] || 'Not verifiable with current sources' });
                load();
              }}
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Generic entity CRUD section ─────────────────────────────────────────
type FieldDef = { name: string; label: string; type?: 'text' | 'number' | 'textarea' | 'select'; options?: string[]; required?: boolean };

function EntitySection({ entity, title, columns, fields }: { entity: string; title: string; columns: string[]; fields?: FieldDef[] }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  const load = () => {
    setErr(null);
    api.get<Record<string, Row[]>>(`/admin/${entity}`).then((r) => setRows(r[entity] ?? [])).catch((e) => setErr(e.message));
  };
  useEffect(load, []);

  const fieldList: FieldDef[] = fields ?? columns.filter((c) => c !== 'id').map((c) => ({ name: c, label: c.replace(/_/g, ' ') }));

  const save = async () => {
    const payload: Record<string, unknown> = {};
    for (const f of fieldList) {
      const v = form[f.name];
      if (v === undefined || v === '') continue;
      payload[f.name] = f.type === 'number' ? Number(v) : v;
    }
    if (editing) {
      await api.patch(`/admin/${entity}/${editing.id}`, payload);
    } else {
      await api.post(`/admin/${entity}`, payload);
    }
    setEditing(null);
    setCreating(false);
    setForm({});
    load();
  };

  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!rows) return <LoadingState />;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <h2 className="font-display text-lg font-bold">{title} <span className="text-sm font-medium text-ink-600">({rows.length})</span></h2>
        <button
          className="btn-primary px-4 py-2 text-xs"
          onClick={() => {
            setCreating(true);
            setEditing(null);
            setForm({});
          }}
        >
          <Plus className="h-3.5 w-3.5" /> New
        </button>
      </div>

      {(creating || editing) && (
        <div className="border-b border-line bg-surface px-6 py-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold">{editing ? `Edit #${editing.id}` : `Create ${title.toLowerCase().replace(/s$/, '')}`}</h3>
            <button className="btn-ghost p-1.5" onClick={() => { setCreating(false); setEditing(null); }} aria-label="Close form">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {fieldList.map((f) => (
              <div key={f.name} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <label className="label text-xs">{f.label}</label>
                {f.type === 'textarea' ? (
                  <textarea
                    className="input min-h-[5rem] text-sm"
                    value={form[f.name] ?? String(editing?.[f.name] ?? '')}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  />
                ) : f.type === 'select' ? (
                  <select
                    className="input text-sm"
                    value={form[f.name] ?? String(editing?.[f.name] ?? '')}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  >
                    <option value="">—</option>
                    {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    className="input text-sm"
                    type={f.type === 'number' ? 'number' : 'text'}
                    value={form[f.name] ?? String(editing?.[f.name] ?? '')}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  />
                )}
              </div>
            ))}
          </div>
          <button className="btn-primary mt-4 px-6 py-2.5 text-sm" onClick={save}>
            {editing ? 'Save changes' : 'Create'}
          </button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-xs uppercase tracking-wider text-ink-600">
              {columns.map((c) => <th key={c} className="px-5 py-3">{c.replace(/_/g, ' ')}</th>)}
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)} className="border-b border-line/60 hover:bg-surface/60">
                {columns.map((c) => (
                  <td key={c} className="max-w-[16rem] truncate px-5 py-3 text-ink-800">
                    {String(row[c] ?? '—')}
                  </td>
                ))}
                <td className="px-5 py-3">
                  <div className="flex gap-1.5">
                    <button
                      className="btn-ghost p-1.5"
                      aria-label="Edit"
                      onClick={() => {
                        setEditing(row);
                        setCreating(false);
                        setForm({});
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      className="btn-ghost p-1.5 text-status-safety"
                      aria-label="Delete"
                      onClick={async () => {
                        if (window.confirm('Delete this record? This is audit-logged.')) {
                          await api.delete(`/admin/${entity}/${row.id}`);
                          load();
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProductsSection() {
  return (
    <EntitySection
      entity="products"
      title="Products"
      columns={['id', 'name', 'slug', 'verification_status', 'verification_date']}
      fields={[
        { name: 'name', label: 'Product name', required: true },
        { name: 'slug', label: 'Slug', required: true },
        { name: 'category_id', label: 'Category ID (1=food, 2=medicine, 3=cosmetics, 4=supplements)', type: 'number', required: true },
        { name: 'brand_id', label: 'Brand ID', type: 'number' },
        { name: 'manufacturer_id', label: 'Manufacturer ID', type: 'number' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'verification_status', label: 'Verification status', type: 'select', options: ['unverified', 'identity_verified', 'verified', 'needs_review'] },
      ]}
    />
  );
}

function ActionsSection() {
  return (
    <EntitySection
      entity="actions"
      title="Regulatory actions"
      columns={['id', 'action_type', 'title', 'jurisdiction', 'scope_level', 'status', 'published_date']}
      fields={[
        { name: 'regulator_id', label: 'Regulator ID', type: 'number', required: true },
        { name: 'source_id', label: 'Source ID', type: 'number', required: true },
        {
          name: 'action_type', label: 'Action type', type: 'select', required: true,
          options: ['ban', 'restriction', 'recall', 'withdrawal', 'not_approved', 'quality_alert', 'safety_warning', 'approval', 'labelling_requirement', 'advisory'],
        },
        { name: 'title', label: 'Title', required: true },
        { name: 'summary', label: 'Summary (what was actually done, scope, dates)', type: 'textarea', required: true },
        { name: 'jurisdiction', label: 'Jurisdiction (IN/US/EU/SG/HK/GLOBAL)', required: true },
        {
          name: 'scope_level', label: 'Scope level', type: 'select', required: true,
          options: ['ingredient', 'product', 'variant', 'batch', 'class_effect'],
        },
        { name: 'effective_date', label: 'Effective date (YYYY-MM-DD)' },
        { name: 'published_date', label: 'Published date (YYYY-MM-DD)' },
        {
          name: 'status', label: 'Status', type: 'select',
          options: ['active', 'proposed', 'superseded', 'resolved', 'stayed'],
        },
      ]}
    />
  );
}

function ImportsSection() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = () => {
    setErr(null);
    api.get<{ imports: Row[] }>('/admin/imports').then((r) => setRows(r.imports)).catch((e) => setErr(e.message));
  };
  useEffect(load, []);

  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!rows) return <LoadingState />;

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line px-6 py-4">
        <h2 className="font-display text-lg font-bold">Data import history</h2>
        <p className="text-xs text-ink-600">Every import run is recorded with its source, record count and status.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-xs uppercase tracking-wider text-ink-600">
              {['id', 'source', 'import type', 'records', 'status', 'notes', 'created'].map((c) => (
                <th key={c} className="px-5 py-3">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)} className="border-b border-line/60">
                <td className="px-5 py-3">{String(r.id)}</td>
                <td className="px-5 py-3">{String(r.register_code ?? '—')}</td>
                <td className="px-5 py-3">{String(r.import_type)}</td>
                <td className="px-5 py-3">{String(r.record_count)}</td>
                <td className="px-5 py-3">
                  <span className={`chip ${r.status === 'completed' ? 'bg-verify-100 text-verify-800' : 'bg-status-quality/10 text-status-quality'}`}>
                    {String(r.status)}
                  </span>
                </td>
                <td className="max-w-[20rem] truncate px-5 py-3 text-ink-700">{String(r.notes ?? '—')}</td>
                <td className="px-5 py-3 text-xs text-ink-600">{String(r.created_at).slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersSection() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = () => {
    setErr(null);
    api.get<{ users: Row[] }>('/admin/users').then((r) => setRows(r.users)).catch((e) => setErr(e.message));
  };
  useEffect(load, []);

  if (err) return (
    <div className="space-y-3">
      <ErrorState message={err} />
      <p className="text-center text-xs text-ink-600">Role management requires an admin account (reviewers see the rest of the dashboard).</p>
    </div>
  );
  if (!rows) return <LoadingState />;

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line px-6 py-4">
        <h2 className="font-display text-lg font-bold">Users &amp; roles</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-xs uppercase tracking-wider text-ink-600">
              {['id', 'email', 'display name', 'role', 'created', 'change role'].map((c) => (
                <th key={c} className="px-5 py-3">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={String(u.id)} className="border-b border-line/60">
                <td className="px-5 py-3">{String(u.id)}</td>
                <td className="px-5 py-3 font-semibold">{String(u.email)}</td>
                <td className="px-5 py-3">{String(u.display_name ?? '—')}</td>
                <td className="px-5 py-3">
                  <span className="chip bg-ink-900/8 text-ink-700">{String(u.role)}</span>
                </td>
                <td className="px-5 py-3 text-xs text-ink-600">{String(u.created_at).slice(0, 10)}</td>
                <td className="px-5 py-3">
                  <select
                    className="input w-auto py-1.5 text-xs"
                    value={String(u.role)}
                    onChange={async (e) => {
                      await api.patch(`/admin/users/${u.id}/role`, { role: e.target.value });
                      load();
                    }}
                  >
                    {['user', 'reviewer', 'admin'].map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AuditSection() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = () => {
    setErr(null);
    api.get<{ audit: Row[] }>('/admin/audit').then((r) => setRows(r.audit)).catch((e) => setErr(e.message));
  };
  useEffect(load, []);

  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!rows) return <LoadingState />;

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line px-6 py-4">
        <h2 className="font-display text-lg font-bold">Audit history</h2>
        <p className="text-xs text-ink-600">Every privileged write: who changed what, when, and the before/after state.</p>
      </div>
      {rows.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-ink-600">No audit entries yet.</p>
      ) : (
        <div className="divide-y divide-line">
          {rows.map((a) => (
            <div key={String(a.id)} className="px-6 py-3.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="chip bg-ink-900 text-white">{String(a.action)}</span>
                <span className="font-semibold">{String(a.entity_type)}</span>
                <span className="text-ink-600">#{String(a.entity_id ?? '—')}</span>
                <span className="ml-auto text-ink-600">user #{String(a.user_id ?? 'system')} · {String(a.created_at)}</span>
              </div>
              {Boolean(a.before_json || a.after_json) && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-[11px] font-semibold text-verify-700">View change detail</summary>
                  <pre className="mt-1.5 overflow-x-auto rounded-xl bg-surface px-4 py-2.5 text-[10px] text-ink-700">
                    before: {String(a.before_json ?? '—')}
                    {'\n'}after: {String(a.after_json ?? '—')}
                  </pre>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CoverageSection() {
  const [rows, setRows] = useState<Row | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = () => {
    setErr(null);
    api.get<Row>('/admin/coverage').then(setRows).catch((e) => setErr(e.message));
  };
  useEffect(load, []);

  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!rows) return <LoadingState />;

  const blocks: { key: string; label: string; icon: ReactNode }[] = [
    { key: 'products_without_barcode', label: 'Products without a verified barcode', icon: <Package className="h-4 w-4" /> },
    { key: 'products_without_labels', label: 'Products without label transcriptions', icon: <Layers className="h-4 w-4" /> },
    { key: 'products_needing_review', label: 'Products needing review', icon: <AlertTriangle className="h-4 w-4" /> },
    { key: 'actions_without_evidence', label: 'Actions without evidence records', icon: <FileSearch className="h-4 w-4" /> },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {blocks.map((b) => (
        <div key={b.key} className="card px-6 py-5">
          <h3 className="flex items-center gap-2 font-display font-bold">
            <span className="text-verify-600">{b.icon}</span> {b.label}
            <span className="chip ml-auto bg-status-quality/10 text-status-quality">{(rows[b.key] as Row[]).length}</span>
          </h3>
          <div className="mt-3 max-h-72 space-y-1.5 overflow-y-auto">
            {(rows[b.key] as Row[]).length === 0 && <p className="text-sm text-verify-700">All clear ✓</p>}
            {(rows[b.key] as Row[]).map((r) => (
              <div key={String(r.id)} className="rounded-xl bg-surface px-4 py-2 text-xs">
                <strong>#{String(r.id)}</strong> {String(r.name ?? r.title ?? '')}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
