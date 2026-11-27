import { all, get } from '../db/index.js';

const RETRIEVED = '2026-11-27';

type ActionRow = {
  id: number; action_type: string; title: string; summary: string; jurisdiction: string;
  scope_level: string; effective_date: string | null; published_date: string | null;
  status: string; event_group: string | null; regulator: string; regulator_country: string;
  source_code: string; source_title: string; source_url: string; source_type: string;
  doc_title: string | null; doc_url: string | null; doc_published: string | null;
};

function actionQuery(where: string, params: unknown[]): ActionRow[] {
  return all<ActionRow>(`
    SELECT a.id, a.action_type, a.title, a.summary, a.jurisdiction, a.scope_level,
           a.effective_date, a.published_date, a.status, a.event_group,
           r.short_name AS regulator, r.country_id AS regulator_country,
           s.register_code AS source_code, s.title AS source_title, s.url AS source_url, s.source_type,
           d.title AS doc_title, d.url AS doc_url, d.published_date AS doc_published
    FROM regulatory_actions a
    JOIN regulators r ON r.id = a.regulator_id
    JOIN sources s ON s.id = a.source_id
    LEFT JOIN source_documents d ON d.id = a.source_document_id
    WHERE ${where}
    ORDER BY a.published_date DESC`, ...params);
}

export function evidenceFor(actionIds: number[]) {
  if (actionIds.length === 0) return new Map<number, unknown[]>();
  const placeholders = actionIds.map(() => '?').join(',');
  const rows = all(`
    SELECT e.id, e.action_id, e.claim_type, e.claim_text, e.evidence_strength, e.verification_status, e.notes,
           s.register_code AS source_code, s.url AS source_url, s.title AS source_title
    FROM evidence_records e JOIN sources s ON s.id = e.source_id
    WHERE e.action_id IN (${placeholders})`, ...actionIds);
  const map = new Map<number, unknown[]>();
  for (const row of rows as Record<string, unknown>[]) {
    const aid = row.action_id as number;
    if (!map.has(aid)) map.set(aid, []);
    map.get(aid)!.push(row);
  }
  return map;
}

export function shapeAction(a: ActionRow, evidenceMap: Map<number, unknown[]>) {
  return {
    id: a.id,
    action_type: a.action_type,
    title: a.title,
    summary: a.summary,
    jurisdiction: a.jurisdiction,
    scope_level: a.scope_level,
    effective_date: a.effective_date,
    published_date: a.published_date,
    status: a.status,
    event_group: a.event_group,
    regulator: a.regulator,
    source: { code: a.source_code, title: a.source_title, url: a.source_url, type: a.source_type, document: a.doc_title ? { title: a.doc_title, url: a.doc_url, published_date: a.doc_published } : null },
    evidence: evidenceMap.get(a.id) ?? [],
  };
}

export function computeCompleteness(p: {
  barcode: boolean; label: boolean; links: number; actions: number; identityEvidence: boolean; brand: boolean; manufacturer: boolean;
}) {
  const weights: [string, number, boolean][] = [
    ['identity', 15, p.brand && p.manufacturer],
    ['variant', 10, true],
    ['barcode', 15, p.barcode],
    ['ingredient_label', 25, p.label],
    ['ingredient_links', 15, p.links > 0],
    ['regulatory_evidence', 10, p.actions > 0 || p.identityEvidence],
    ['verification', 10, p.identityEvidence],
  ];
  const score = weights.reduce((acc, [, w, ok]) => acc + (ok ? w : 0), 0);
  return {
    score,
    breakdown: weights.map(([key, weight, ok]) => ({ key, weight, complete: ok })),
  };
}

export function getProductReport(slugOrId: string) {
  const product = get<Record<string, unknown>>(`
    SELECT p.*, c.slug AS category_slug, c.name AS category_name,
           b.name AS brand_name, b.slug AS brand_slug,
           m.name AS manufacturer_name, m.slug AS manufacturer_slug
    FROM products p
    JOIN categories c ON c.id = p.category_id
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN manufacturers m ON m.id = p.manufacturer_id
    WHERE p.slug = ? OR p.id = ?`, slugOrId, Number(slugOrId) || -1);
  if (!product) return null;
  const pid = product.id as number;

  const variants = all<Record<string, unknown>>('SELECT * FROM product_variants WHERE product_id = ? ORDER BY id', pid);
  const variantData = variants.map(v => {
    const vid = v.id as number;
    const barcodes = all('SELECT code, barcode_type, verified FROM barcodes WHERE variant_id = ?', vid);
    const links = all(`
      SELECT pi.function, pi.position, pi.evidence_strength, pi.is_allergen,
             i.id AS ingredient_id, i.name, i.slug, i.ins_number, i.e_number, i.kind, i.plain_summary
      FROM product_ingredients pi JOIN ingredients i ON i.id = pi.ingredient_id
      WHERE pi.product_id = ? AND (pi.variant_id = ? OR pi.variant_id IS NULL)
      ORDER BY pi.position`, pid, vid);
    const out: Record<string, unknown> = { ...v };
    out.barcodes = barcodes;
    out.ingredient_links = links;
    return out;
  });

  // product-level actions
  const prodActions = actionQuery('a.id IN (SELECT action_id FROM affected_products WHERE product_id = ?)', [pid]);
  const evMap = evidenceFor(prodActions.map(a => a.id));

  // ingredient-level actions for ingredients present in this product
  const ingredientIds = all<{ ingredient_id: number }>(
    'SELECT DISTINCT ingredient_id FROM product_ingredients WHERE product_id = ?', pid).map(r => r.ingredient_id);
  const ingActionsList = ingredientIds.length
    ? actionQuery(`a.id IN (SELECT action_id FROM affected_ingredients WHERE ingredient_id IN (${ingredientIds.map(() => '?').join(',')}))`, ingredientIds)
    : [];
  const ingEvMap = evidenceFor(ingActionsList.map(a => a.id));

  // group ingredient actions by ingredient
  const ingActions: Record<number, { ingredient: unknown; actions: unknown[] }> = {};
  for (const iid of ingredientIds) {
    const ing = get('SELECT id, name, slug, kind, plain_summary FROM ingredients WHERE id = ?', iid);
    ingActions[iid] = { ingredient: ing, actions: [] };
  }
  for (const a of ingActionsList) {
    const rows = all<{ ingredient_id: number }>('SELECT ingredient_id FROM affected_ingredients WHERE action_id = ?', a.id);
    for (const r of rows) {
      if (ingActions[r.ingredient_id]) ingActions[r.ingredient_id].actions.push(shapeAction(a, ingEvMap));
    }
  }

  // identity + product evidence
  const identityEvidence = all(`
    SELECT e.claim_type, e.claim_text, e.evidence_strength, e.notes, s.register_code AS source_code, s.url AS source_url, s.title AS source_title
    FROM evidence_records e JOIN sources s ON s.id = e.source_id
    WHERE e.product_id = ?`, pid);

  const hasBarcode = variantData.some(v => (v.barcodes as unknown[]).length > 0);
  const hasLabel = variantData.some(v => v.ingredients_label_text);
  const linkCount = variantData.reduce((n, v) => n + (v.ingredient_links as unknown[]).length, 0);
  const completeness = computeCompleteness({
    barcode: hasBarcode, label: hasLabel, links: linkCount,
    actions: prodActions.length + ingActionsList.length,
    identityEvidence: identityEvidence.length > 0,
    brand: !!product.brand_name, manufacturer: !!product.manufacturer_name,
  });

  // limitations — generated, honest, dated
  const limitations: string[] = [];
  limitations.push(`Coverage limitation: this report reflects only the sources in the TruthScan source register as of ${RETRIEVED}. A missing alert is not proof of safety.`);
  if (prodActions.length === 0 && ingActionsList.length === 0) {
    limitations.push(`No verified regulatory alert for this product or its linked ingredients is recorded in our sources as of ${RETRIEVED}.`);
  }
  if (!hasLabel) limitations.push('Full ingredient label transcription is pending verification — ingredient-level checks may be incomplete.');
  if (!hasBarcode) limitations.push('Barcode not yet verified for this product — scanning this pack may return "unknown barcode".');
  if (completeness.score < 60) limitations.push('Data completeness is below 60%: treat this report as a partial picture.');
  if (product.category_slug === 'medicine') {
    limitations.push('Medicines: TruthScan displays verified regulatory information only. It does not provide medical advice, diagnosis, dosage recommendations or guidance to start/stop any medicine. Consult a qualified doctor or pharmacist.');
  }
  if ((product.category_slug as string) === 'supplements') {
    limitations.push('Supplements: a licensed product is not a proven treatment. Check for AYUSH/FSSAI licensing and batch testing, especially for mineral-based preparations.');
  }

  // dedupe event groups across product actions for the "findings" count
  const seenGroups = new Set<string>();
  for (const a of prodActions) if (a.event_group) seenGroups.add(a.event_group);

  return {
    product: {
      id: product.id, slug: product.slug, name: product.name, description: product.description,
      verification_status: product.verification_status, verification_date: product.verification_date,
      last_reviewed_at: product.last_reviewed_at,
      category: { slug: product.category_slug, name: product.category_name },
      brand: product.brand_name ? { name: product.brand_name, slug: product.brand_slug } : null,
      manufacturer: product.manufacturer_name ? { name: product.manufacturer_name, slug: product.manufacturer_slug } : null,
    },
    variants: variantData,
    product_actions: prodActions.map(a => shapeAction(a, evMap)),
    ingredient_actions: Object.values(ingActions),
    identity_evidence: identityEvidence,
    independent_findings_count: prodActions.length,
    event_group_count: seenGroups.size,
    completeness,
    limitations,
    retrieved_at: RETRIEVED,
  };
}

export function barcodeLookup(code: string) {
  const rows = all<Record<string, unknown>>(`
    SELECT b.code, b.verified, b.barcode_type, v.id AS variant_id, v.name AS variant_name, v.product_id, p.slug AS product_slug, p.name AS product_name
    FROM barcodes b JOIN product_variants v ON v.id = b.variant_id JOIN products p ON p.id = v.product_id
    WHERE b.code = ?`, code);
  return rows.map(r => ({
    ...r,
    match_confidence: r.verified ? 'high' : 'medium',
    match_note: r.verified
      ? 'Barcode verified against the source database record.'
      : 'Barcode present but not independently verified against packaging.',
  }));
}

export function compareProducts(slugs: string[]) {
  const reports = slugs.map(s => getProductReport(s)).filter(Boolean);
  return {
    products: reports.map(r => (r as NonNullable<ReturnType<typeof getProductReport>>).product),
    rows: [
      { key: 'category', label: 'Category', values: reports.map(r => (r as any).product.category.name) },
      { key: 'brand', label: 'Brand', values: reports.map(r => (r as any).product.brand?.name ?? '—') },
      { key: 'manufacturer', label: 'Manufacturer', values: reports.map(r => (r as any).product.manufacturer?.name ?? '—') },
      { key: 'verification', label: 'Verification status', values: reports.map(r => (r as any).product.verification_status) },
      { key: 'completeness', label: 'Data completeness', values: reports.map(r => `${(r as any).completeness.score}%`) },
      { key: 'variants', label: 'Variants recorded', values: reports.map(r => String((r as any).variants.length)) },
      { key: 'barcode', label: 'Verified barcode', values: reports.map(r => (r as any).variants.some((v: any) => v.barcodes?.length) ? 'Yes' : 'Not yet') },
      { key: 'ingredients', label: 'Ingredient links', values: reports.map(r => String((r as any).variants.reduce((n: number, v: any) => n + v.ingredient_links.length, 0))) },
      {
        key: 'findings', label: 'Regulatory findings (product scope)',
        values: reports.map(r => (r as any).product_actions.length === 0
          ? `None recorded as of ${RETRIEVED} (not proof of safety)`
          : (r as any).product_actions.map((a: any) => `${a.action_type} · ${a.jurisdiction}`).join('; ')),
      },
    ],
    note: 'Comparison uses verified attributes only. Missing values are shown as unknown and are never estimated.',
  };
}
