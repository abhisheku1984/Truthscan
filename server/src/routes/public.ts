import { Router } from 'express';
import { z } from 'zod';
import { all, get, run } from '../db/index.js';
import { search } from '../lib/search.js';
import { getProductReport, barcodeLookup, compareProducts, shapeAction, evidenceFor } from '../lib/report.js';
import { asyncRoute, HttpError } from '../middleware/errors.js';

export const publicRouter = Router();

publicRouter.get('/categories', (_req, res) => {
  const rows = all(`
    SELECT c.*, COUNT(p.id) AS product_count
    FROM categories c LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id ORDER BY c.id`);
  res.json({ categories: rows });
});

publicRouter.get('/search', (req, res) => {
  const q = String(req.query.q ?? '').slice(0, 200);
  const category = req.query.category ? String(req.query.category) : undefined;
  res.json(search(q, category));
});

publicRouter.get('/products/:slug', (req, res) => {
  const report = getProductReport(req.params.slug);
  if (!report) throw new HttpError(404, 'product_not_found');
  res.json(report);
});

publicRouter.get('/barcode/:code', (req, res) => {
  const matches = barcodeLookup(req.params.code);
  res.json({
    code: req.params.code,
    matches,
    note: matches.length === 0
      ? 'Unknown barcode: no verified product record in TruthScan for this code. This does NOT mean the product is unsafe or fake — the barcode may be new, regional, or simply not yet in our database. Try manual search below.'
      : 'A barcode identifies a product pack, not its safety. Always read the full product report.',
  });
});

publicRouter.get('/ingredients/:slug', (req, res) => {
  const ing = get('SELECT * FROM ingredients WHERE slug = ? OR id = ?', req.params.slug, Number(req.params.slug) || -1);
  if (!ing) throw new HttpError(404, 'ingredient_not_found');
  const id = (ing as { id: number }).id;
  const synonyms = all('SELECT synonym FROM ingredient_synonyms WHERE ingredient_id = ?', id);
  const identifiers = all('SELECT system, value FROM ingredient_identifiers WHERE ingredient_id = ?', id);
  const actionRows = all(`
    SELECT a.id, a.action_type, a.title, a.summary, a.jurisdiction, a.scope_level,
           a.effective_date, a.published_date, a.status, a.event_group,
           r.short_name AS regulator, r.country_id AS regulator_country,
           s.register_code AS source_code, s.title AS source_title, s.url AS source_url, s.source_type,
           d.title AS doc_title, d.url AS doc_url, d.published_date AS doc_published
    FROM regulatory_actions a
    JOIN affected_ingredients ai ON ai.action_id = a.id
    JOIN regulators r ON r.id = a.regulator_id
    JOIN sources s ON s.id = a.source_id
    LEFT JOIN source_documents d ON d.id = a.source_document_id
    WHERE ai.ingredient_id = ?
    ORDER BY a.published_date DESC`, id);
  const presentIn = all(`
    SELECT DISTINCT p.id, p.slug, p.name FROM products p
    JOIN product_ingredients pi ON pi.product_id = p.id
    WHERE pi.ingredient_id = ? LIMIT 30`, id);
  const evidence = all(`
    SELECT e.claim_type, e.claim_text, e.evidence_strength, e.notes, s.register_code AS source_code, s.url AS source_url, s.title AS source_title
    FROM evidence_records e JOIN sources s ON s.id = e.source_id
    WHERE e.ingredient_id = ?
       OR e.action_id IN (SELECT action_id FROM affected_ingredients WHERE ingredient_id = ?)`, id, id);
  res.json({
    ingredient: ing,
    synonyms,
    identifiers,
    actions: actionRows.map(r => shapeAction(r as never, new Map())),
    present_in: presentIn,
    evidence,
    limitation: 'Ingredient-level information is not a product verdict. Actual exposure depends on the dose in a specific product, which may be unverified.',
    retrieved_at: '2026-11-27',
  });
});

publicRouter.get('/compare', (req, res) => {
  const slugs = String(req.query.slugs ?? '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 4);
  if (slugs.length < 2) throw new HttpError(400, 'need_at_least_two_products');
  res.json(compareProducts(slugs));
});

publicRouter.get('/actions', (req, res) => {
  const { jurisdiction, action_type, status } = req.query;
  const where: string[] = ['1=1'];
  const params: unknown[] = [];
  if (jurisdiction) { where.push('a.jurisdiction = ?'); params.push(String(jurisdiction)); }
  if (action_type) { where.push('a.action_type = ?'); params.push(String(action_type)); }
  if (status) { where.push('a.status = ?'); params.push(String(status)); }
  const rows = all(`
    SELECT a.id, a.action_type, a.title, a.summary, a.jurisdiction, a.scope_level,
           a.effective_date, a.published_date, a.status, a.event_group,
           r.short_name AS regulator, r.country_id AS regulator_country,
           s.register_code AS source_code, s.title AS source_title, s.url AS source_url, s.source_type,
           d.title AS doc_title, d.url AS doc_url, d.published_date AS doc_published
    FROM regulatory_actions a
    JOIN regulators r ON r.id = a.regulator_id
    JOIN sources s ON s.id = a.source_id
    LEFT JOIN source_documents d ON d.id = a.source_document_id
    WHERE ${where.join(' AND ')}
    ORDER BY a.published_date DESC`, ...params);
  res.json({ actions: rows.map(r => shapeAction(r as never, new Map())), retrieved_at: '2026-11-27' });
});

publicRouter.get('/sources', (_req, res) => {
  const rows = all(`
    SELECT s.*, (SELECT COUNT(*) FROM source_documents d WHERE d.source_id = s.id) AS document_count
    FROM sources s ORDER BY s.register_code`);
  const docs = all('SELECT * FROM source_documents ORDER BY id');
  res.json({
    sources: rows,
    documents: docs,
    policy: [
      'Every regulatory claim links to a source in this register plus a specific document, publication date and retrieval date.',
      'Actions are stored per jurisdiction; a foreign action is never presented as an Indian action.',
      'Duplicate notices of one event share an event_group and are never summed as independent findings.',
      'A missing alert is never presented as proof of safety.',
    ],
  });
});

publicRouter.get('/coverage', (_req, res) => {
  const targets: Record<string, number> = { food: 100, medicine: 30, cosmetics: 30, supplements: 30 };
  const perCategory = all<{ slug: string; name: string; n: number }>(`
    SELECT c.slug, c.name, COUNT(p.id) AS n
    FROM categories c LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id ORDER BY c.id`);
  const verification = all<{ verification_status: string; n: number }>(
    'SELECT verification_status, COUNT(*) AS n FROM products GROUP BY verification_status');
  const barcoded = get<{ n: number }>(
    'SELECT COUNT(DISTINCT v.product_id) AS n FROM barcodes b JOIN product_variants v ON v.id = b.variant_id')!.n;
  const labelCount = get<{ n: number }>(
    'SELECT COUNT(*) AS n FROM product_variants WHERE ingredients_label_text IS NOT NULL')!.n;
  res.json({
    categories: perCategory.map(c => ({
      ...c,
      target: targets[c.slug] ?? 0,
      pct_of_target: targets[c.slug] ? Math.round((Number(c.n) / targets[c.slug]) * 100) : null,
    })),
    verification,
    products_with_verified_barcode: barcoded,
    variants_with_label_transcription: labelCount,
    sources_registered: get<{ n: number }>('SELECT COUNT(*) AS n FROM sources')!.n,
    evidence_records: get<{ n: number }>('SELECT COUNT(*) AS n FROM evidence_records')!.n,
    regulatory_actions: get<{ n: number }>('SELECT COUNT(*) AS n FROM regulatory_actions')!.n,
    note: 'TruthScan publishes only verified information. Targets (100 food / 30 medicines / 30 cosmetics / 30 supplements) are pilot goals; the counts above are what is actually verified today.',
  });
});

const submissionSchema = z.object({
  submission_type: z.enum(['product_correction', 'new_product', 'feedback', 'source_tip']),
  payload: z.record(z.unknown()),
});

publicRouter.post('/submissions', asyncRoute(async (req, res) => {
  const parsed = submissionSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'invalid_input');
  const { submission_type, payload } = parsed.data;
  run(`INSERT INTO user_submissions (user_id, submission_type, payload_json, status) VALUES (?, ?, ?, 'new')`,
    req.user?.id ?? null, submission_type, JSON.stringify(payload));
  const id = get<{ id: number }>('SELECT last_insert_rowid() AS id')!.id;
  run(`INSERT INTO review_tasks (subject_type, subject_id, status, priority, notes) VALUES ('submission', ?, 'open', 3, ?)`,
    id, `New ${submission_type} submission`);
  res.status(201).json({ id, status: 'new', message: 'Thank you. Submissions are reviewed by the TruthScan verification team before publication.' });
}));

// ── Public product & ingredient lists (sitemaps, demo snapshots, browse) ──

publicRouter.get('/products', (req, res) => {
  const category = req.query.category ? String(req.query.category) : null;
  const rows = category
    ? all(`SELECT p.id, p.slug, p.name, p.description, p.verification_status,
               c.slug AS category_slug, c.name AS category_name, b.name AS brand_name, m.name AS manufacturer_name
           FROM products p JOIN categories c ON c.id = p.category_id
           LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN manufacturers m ON m.id = p.manufacturer_id
           WHERE c.slug = ? ORDER BY p.name`, category)
    : all(`SELECT p.id, p.slug, p.name, p.description, p.verification_status,
               c.slug AS category_slug, c.name AS category_name, b.name AS brand_name, m.name AS manufacturer_name
           FROM products p JOIN categories c ON c.id = p.category_id
           LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN manufacturers m ON m.id = p.manufacturer_id
           ORDER BY p.name`);
  res.json({ products: rows, retrieved_at: '2026-11-27' });
});

publicRouter.get('/ingredients', (_req, res) => {
  const rows = all(`SELECT id, slug, name, kind, e_number, ins_number, common_uses, plain_summary, verification_status
                    FROM ingredients ORDER BY name`);
  res.json({ ingredients: rows, retrieved_at: '2026-11-27' });
});

// ── Banned, recalled & alerted products ("banned any time") ────────────

const HARD_ACTION_TYPES = ['ban', 'recall', 'withdrawal', 'not_approved', 'quality_alert'];

publicRouter.get('/flagged', (_req, res) => {
  const rows = all(`
    SELECT a.id, a.action_type, a.title, a.summary, a.jurisdiction, a.scope_level,
           a.effective_date, a.published_date, a.status, a.event_group,
           r.short_name AS regulator, r.country_id AS regulator_country,
           s.register_code AS source_code, s.title AS source_title, s.url AS source_url, s.source_type,
           d.title AS doc_title, d.url AS doc_url, d.published_date AS doc_published
    FROM regulatory_actions a
    JOIN regulators r ON r.id = a.regulator_id
    JOIN sources s ON s.id = a.source_id
    LEFT JOIN source_documents d ON d.id = a.source_document_id
    WHERE a.action_type IN (${HARD_ACTION_TYPES.map(() => '?').join(',')})
    ORDER BY a.published_date DESC`, ...HARD_ACTION_TYPES);

  const evMap = evidenceFor(rows.map(r => r.id as number));
  const items = rows.map((a) => {
    const shaped = shapeAction(a as never, evMap);
    const linkedProducts = all(`
      SELECT p.slug, p.name, c.name AS category_name, ap.variant_id
      FROM affected_products ap JOIN products p ON p.id = ap.product_id JOIN categories c ON c.id = p.category_id
      WHERE ap.action_id = ?`, a.id);
    const linkedIngredients = all(`
      SELECT i.slug, i.name FROM affected_ingredients ai JOIN ingredients i ON i.id = ai.ingredient_id
      WHERE ai.action_id = ?`, a.id);
    return {
      ...shaped,
      linked_products: linkedProducts,
      linked_ingredients: linkedIngredients,
      is_current: a.status === 'active' || a.status === 'proposed',
    };
  });

  const productEverFlagged = all(`
    SELECT DISTINCT p.slug, p.name, c.name AS category_name, p.description,
      (SELECT COUNT(*) FROM affected_products ap JOIN regulatory_actions a2 ON a2.id = ap.action_id
        WHERE ap.product_id = p.id AND a2.action_type IN (${HARD_ACTION_TYPES.map(() => '?').join(',')})) AS hard_action_count
    FROM affected_products ap
    JOIN regulatory_actions a ON a.id = ap.action_id
    JOIN products p ON p.id = ap.product_id
    JOIN categories c ON c.id = p.category_id
    WHERE a.action_type IN (${HARD_ACTION_TYPES.map(() => '?').join(',')})
    ORDER BY hard_action_count DESC, p.name`, ...HARD_ACTION_TYPES, ...HARD_ACTION_TYPES);

  res.json({
    actions: items,
    products_ever_flagged: productEverFlagged,
    counts: {
      total_actions: items.length,
      current: items.filter(i => i.is_current).length,
      historic: items.filter(i => !i.is_current).length,
      products_ever_flagged: productEverFlagged.length,
    },
    note: 'This page lists products that have been banned, recalled, withdrawn or flagged by a regulator at ANY time — including historic actions that were later resolved or set aside. A historic action describes a dated event, not the current status of the product. Always read the jurisdiction and dates.',
    retrieved_at: '2026-11-27',
  });
});
