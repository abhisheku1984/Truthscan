import { Router } from 'express';
import { z } from 'zod';
import { all, get, run } from '../db/index.js';
import { requireRole, attachUser } from '../middleware/auth.js';
import { asyncRoute, HttpError } from '../middleware/errors.js';
import { audit } from '../middleware/audit.js';

export const adminRouter = Router();
adminRouter.use(attachUser);
adminRouter.use(requireRole('reviewer', 'admin'));

// ── Dashboard ──────────────────────────────────────────────────────────
adminRouter.get('/stats', (_req, res) => {
  res.json({
    products: get<{ n: number }>('SELECT COUNT(*) AS n FROM products')!.n,
    variants: get<{ n: number }>('SELECT COUNT(*) AS n FROM product_variants')!.n,
    ingredients: get<{ n: number }>('SELECT COUNT(*) AS n FROM ingredients')!.n,
    regulatory_actions: get<{ n: number }>('SELECT COUNT(*) AS n FROM regulatory_actions')!.n,
    evidence_records: get<{ n: number }>('SELECT COUNT(*) AS n FROM evidence_records')!.n,
    sources: get<{ n: number }>('SELECT COUNT(*) AS n FROM sources')!.n,
    open_review_tasks: get<{ n: number }>("SELECT COUNT(*) AS n FROM review_tasks WHERE status IN ('open','in_progress')")!.n,
    new_submissions: get<{ n: number }>("SELECT COUNT(*) AS n FROM user_submissions WHERE status = 'new'")!.n,
    users: get<{ n: number }>('SELECT COUNT(*) AS n FROM users')!.n,
    by_category: all('SELECT c.slug, c.name, COUNT(p.id) AS n FROM categories c LEFT JOIN products p ON p.category_id = c.id GROUP BY c.id'),
    by_verification: all('SELECT verification_status, COUNT(*) AS n FROM products GROUP BY verification_status'),
    recent_audit: all('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 10'),
  });
});

// ── Review queue & submissions ─────────────────────────────────────────
adminRouter.get('/review-queue', (_req, res) => {
  res.json({ tasks: all('SELECT * FROM review_tasks ORDER BY status, priority, created_at DESC') });
});

const taskPatch = z.object({
  status: z.enum(['open', 'in_progress', 'done', 'rejected']).optional(),
  assigned_to: z.number().nullable().optional(),
  notes: z.string().max(2000).optional(),
});

adminRouter.patch('/review-queue/:id', asyncRoute(async (req, res) => {
  const parsed = taskPatch.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'invalid_input');
  const before = get('SELECT * FROM review_tasks WHERE id = ?', req.params.id);
  if (!before) throw new HttpError(404, 'task_not_found');
  const d = parsed.data;
  run(`UPDATE review_tasks SET status = COALESCE(?, status), assigned_to = ?, notes = COALESCE(?, notes), updated_at = datetime('now') WHERE id = ?`,
    d.status ?? null, d.assigned_to === undefined ? (before as any).assigned_to : d.assigned_to, d.notes ?? null, req.params.id);
  const after = get('SELECT * FROM review_tasks WHERE id = ?', req.params.id);
  audit(req.user, 'review_task', req.params.id, 'update', before, after);
  res.json({ task: after });
}));

adminRouter.get('/submissions', (_req, res) => {
  res.json({
    submissions: all(`
      SELECT us.*, u.email AS user_email FROM user_submissions us
      LEFT JOIN users u ON u.id = us.user_id
      ORDER BY us.created_at DESC LIMIT 200`),
  });
});

const submissionPatch = z.object({
  status: z.enum(['new', 'in_review', 'accepted', 'rejected']).optional(),
  resolution_note: z.string().max(2000).optional(),
});

adminRouter.patch('/submissions/:id', asyncRoute(async (req, res) => {
  const parsed = submissionPatch.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'invalid_input');
  const before = get('SELECT * FROM user_submissions WHERE id = ?', req.params.id);
  if (!before) throw new HttpError(404, 'submission_not_found');
  const d = parsed.data;
  const resolved = d.status === 'accepted' || d.status === 'rejected';
  run(`UPDATE user_submissions SET status = COALESCE(?, status), resolution_note = COALESCE(?, resolution_note),
       resolved_at = CASE WHEN ? THEN datetime('now') ELSE resolved_at END,
       resolved_by = CASE WHEN ? THEN ? ELSE resolved_by END
       WHERE id = ?`,
    d.status ?? null, d.resolution_note ?? null, resolved ? 1 : 0, resolved ? 1 : 0, req.user!.id, req.params.id);
  const after = get('SELECT * FROM user_submissions WHERE id = ?', req.params.id);
  audit(req.user, 'user_submission', req.params.id, 'update', before, after);
  res.json({ submission: after });
}));

// ── Generic entity CRUD helper ─────────────────────────────────────────
function crudRoutes(entity: string, table: string, createSchema: z.ZodTypeAny, patchSchema: z.ZodTypeAny, orderBy = 'id') {
  adminRouter.get(`/${entity}`, (req, res) => {
    const q = String(req.query.q ?? '').trim();
    const rows = q
      ? all(`SELECT * FROM ${table} WHERE LOWER(name) LIKE ? ORDER BY ${orderBy} LIMIT 200`, `%${q.toLowerCase()}%`)
      : all(`SELECT * FROM ${table} ORDER BY ${orderBy} LIMIT 500`);
    res.json({ [entity]: rows });
  });

  adminRouter.post(`/${entity}`, asyncRoute(async (req, res) => {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, 'invalid_input');
    const d = parsed.data as Record<string, unknown>;
    const cols = Object.keys(d);
    run(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`, ...cols.map(c => d[c]));
    const id = get<{ id: number }>('SELECT last_insert_rowid() AS id')!.id;
    const row = get(`SELECT * FROM ${table} WHERE id = ?`, id);
    audit(req.user, entity, id, 'create', undefined, row);
    res.status(201).json({ row });
  }));

  adminRouter.patch(`/${entity}/:id`, asyncRoute(async (req, res) => {
    const parsed = patchSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, 'invalid_input');
    const before = get(`SELECT * FROM ${table} WHERE id = ?`, req.params.id);
    if (!before) throw new HttpError(404, `${entity}_not_found`);
    const d = parsed.data as Record<string, unknown>;
    const cols = Object.keys(d).filter(k => d[k] !== undefined);
    if (cols.length > 0) {
      run(`UPDATE ${table} SET ${cols.map(c => `${c} = ?`).join(', ')} WHERE id = ?`, ...cols.map(c => d[c]), req.params.id);
    }
    const after = get(`SELECT * FROM ${table} WHERE id = ?`, req.params.id);
    audit(req.user, entity, req.params.id, 'update', before, after);
    res.json({ row: after });
  }));

  adminRouter.delete(`/${entity}/:id`, asyncRoute(async (req, res) => {
    const before = get(`SELECT * FROM ${table} WHERE id = ?`, req.params.id);
    if (!before) throw new HttpError(404, `${entity}_not_found`);
    run(`DELETE FROM ${table} WHERE id = ?`, req.params.id);
    audit(req.user, entity, req.params.id, 'delete', before, undefined);
    res.json({ ok: true });
  }));
}

const productCreate = z.object({
  category_id: z.number(), brand_id: z.number().nullable().optional(), manufacturer_id: z.number().nullable().optional(),
  name: z.string().min(2).max(200), slug: z.string().min(2).max(200), description: z.string().max(2000).nullable().optional(),
  verification_status: z.enum(['unverified', 'identity_verified', 'verified', 'needs_review']).optional(),
});
const productPatch = productCreate.partial();
crudRoutes('products', 'products', productCreate, productPatch, 'name');

const ingredientCreate = z.object({
  name: z.string().min(2).max(200), slug: z.string().min(2).max(200),
  kind: z.string().max(60).optional(), common_uses: z.string().max(1000).nullable().optional(),
  description: z.string().max(4000).nullable().optional(), plain_summary: z.string().max(4000).nullable().optional(),
  ins_number: z.string().max(20).nullable().optional(), e_number: z.string().max(20).nullable().optional(), cas_number: z.string().max(20).nullable().optional(),
  verification_status: z.string().max(30).optional(),
});
crudRoutes('ingredients', 'ingredients', ingredientCreate, ingredientCreate.partial(), 'name');

const actionCreate = z.object({
  regulator_id: z.number(), source_id: z.number(), source_document_id: z.number().nullable().optional(),
  event_group: z.string().max(120).nullable().optional(),
  action_type: z.enum(['ban', 'restriction', 'recall', 'withdrawal', 'not_approved', 'quality_alert', 'safety_warning', 'approval', 'labelling_requirement', 'advisory']),
  title: z.string().min(4).max(300), summary: z.string().min(10).max(6000),
  jurisdiction: z.string().max(20), scope_level: z.enum(['ingredient', 'product', 'variant', 'batch', 'class_effect']),
  effective_date: z.string().max(20).nullable().optional(), published_date: z.string().max(20).nullable().optional(),
  status: z.enum(['active', 'superseded', 'resolved', 'stayed', 'proposed']).optional(),
});
crudRoutes('actions', 'regulatory_actions', actionCreate, actionCreate.partial().extend({ verification_status: z.string().max(30).optional() }), 'published_date DESC');

const evidenceCreate = z.object({
  claim_type: z.string().max(60), claim_text: z.string().min(10).max(4000),
  action_id: z.number().nullable().optional(), product_id: z.number().nullable().optional(), ingredient_id: z.number().nullable().optional(),
  source_id: z.number(), source_document_id: z.number().nullable().optional(),
  evidence_strength: z.enum(['strong', 'moderate', 'weak']).optional(),
  verification_status: z.enum(['verified', 'pending', 'disputed']).optional(),
  notes: z.string().max(2000).nullable().optional(),
});
crudRoutes('evidence', 'evidence_records', evidenceCreate, evidenceCreate.partial());

const sourceCreate = z.object({
  register_code: z.string().max(10), title: z.string().min(4).max(300), publisher: z.string().max(200),
  jurisdiction: z.string().max(20), source_type: z.string().max(30), url: z.string().max(500),
  published_date: z.string().max(20).nullable().optional(), license_notes: z.string().max(500).nullable().optional(),
  update_frequency: z.string().max(100).nullable().optional(),
});
crudRoutes('sources', 'sources', sourceCreate, sourceCreate.partial(), 'register_code');

// ── References needed for admin forms ──────────────────────────────────
adminRouter.get('/reference', (_req, res) => {
  res.json({
    categories: all('SELECT * FROM categories'),
    brands: all('SELECT * FROM brands ORDER BY name'),
    manufacturers: all('SELECT * FROM manufacturers ORDER BY name'),
    regulators: all('SELECT * FROM regulators ORDER BY short_name'),
    sources: all('SELECT id, register_code, title FROM sources ORDER BY register_code'),
    source_documents: all('SELECT id, source_id, title FROM source_documents'),
    reviewers: all("SELECT u.id, u.email, p.display_name FROM users u LEFT JOIN user_profiles p ON p.user_id = u.id WHERE u.role IN ('reviewer','admin')"),
  });
});

// ── Users & roles (admin only) ─────────────────────────────────────────
adminRouter.get('/users', requireRole('admin'), (_req, res) => {
  res.json({
    users: all(`SELECT u.id, u.email, u.role, u.created_at, p.display_name,
      (SELECT GROUP_CONCAT(role) FROM admin_roles WHERE user_id = u.id) AS granted_roles
      FROM users u LEFT JOIN user_profiles p ON p.user_id = u.id ORDER BY u.id`),
  });
});

const rolePatch = z.object({ role: z.enum(['user', 'reviewer', 'admin']) });
adminRouter.patch('/users/:id/role', requireRole('admin'), asyncRoute(async (req, res) => {
  const parsed = rolePatch.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'invalid_input');
  const before = get('SELECT id, email, role FROM users WHERE id = ?', req.params.id);
  if (!before) throw new HttpError(404, 'user_not_found');
  run('UPDATE users SET role = ?, updated_at = datetime(\'now\') WHERE id = ?', parsed.data.role, req.params.id);
  if (parsed.data.role !== 'user') {
    run('INSERT OR IGNORE INTO admin_roles (user_id, role, granted_by) VALUES (?, ?, ?)', req.params.id, parsed.data.role, req.user!.id);
  }
  const after = get('SELECT id, email, role FROM users WHERE id = ?', req.params.id);
  audit(req.user, 'user', req.params.id, 'role_change', before, after);
  res.json({ user: after });
}));

// ── Audit & imports ────────────────────────────────────────────────────
adminRouter.get('/audit', (req, res) => {
  const limit = Math.min(Number(req.query.limit ?? 100), 500);
  res.json({ audit: all('SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?', limit) });
});

adminRouter.get('/imports', (_req, res) => {
  res.json({
    imports: all(`SELECT di.*, s.register_code, s.title AS source_title
      FROM data_import_history di LEFT JOIN sources s ON s.id = di.source_id
      ORDER BY di.created_at DESC`),
  });
});

const importSchema = z.object({
  source_id: z.number().nullable().optional(),
  import_type: z.string().max(60),
  record_count: z.number().min(0).optional(),
  status: z.enum(['completed', 'partial', 'failed']).optional(),
  notes: z.string().max(2000).nullable().optional(),
});

adminRouter.post('/imports', asyncRoute(async (req, res) => {
  const parsed = importSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'invalid_input');
  const d = parsed.data;
  run(`INSERT INTO data_import_history (source_id, import_type, record_count, status, performed_by, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
    d.source_id ?? null, d.import_type, d.record_count ?? 0, d.status ?? 'completed', req.user!.id, d.notes ?? null);
  const id = get<{ id: number }>('SELECT last_insert_rowid() AS id')!.id;
  audit(req.user, 'data_import', id, 'create', undefined, d);
  res.status(201).json({ id });
}));

// ── Coverage (admin detail) ────────────────────────────────────────────
adminRouter.get('/coverage', (_req, res) => {
  res.json({
    products_without_barcode: all(`SELECT p.id, p.slug, p.name FROM products p
      WHERE NOT EXISTS (SELECT 1 FROM barcodes b JOIN product_variants v ON v.id = b.variant_id WHERE v.product_id = p.id) LIMIT 100`),
    products_without_labels: all(`SELECT p.id, p.slug, p.name FROM products p
      WHERE NOT EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.ingredients_label_text IS NOT NULL) LIMIT 100`),
    products_needing_review: all(`SELECT id, slug, name, verification_status FROM products
      WHERE verification_status IN ('unverified','needs_review') LIMIT 100`),
    actions_without_evidence: all(`SELECT a.id, a.title FROM regulatory_actions a
      WHERE NOT EXISTS (SELECT 1 FROM evidence_records e WHERE e.action_id = a.id) LIMIT 100`),
  });
});
