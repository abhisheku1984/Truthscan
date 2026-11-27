import bcrypt from 'bcryptjs';
import { db, all, get, run, initSchema } from './index.js';
import { countries, regulators, sources, categories } from '../data/seed/reference.js';
import { ingredients } from '../data/seed/ingredients.js';
import { actions } from '../data/seed/actions.js';
import { products } from '../data/seed/products.js';

const TABLES = [
  'audit_logs', 'review_tasks', 'user_submissions', 'saved_products', 'admin_roles', 'user_profiles',
  'quantum_runs', 'data_import_history', 'evidence_records', 'affected_batches', 'affected_ingredients',
  'affected_products', 'regulatory_actions', 'source_documents', 'sources', 'product_ingredients',
  'ingredient_synonyms', 'ingredient_identifiers', 'ingredients', 'barcodes', 'product_images',
  'product_variants', 'products', 'brands', 'manufacturers', 'categories', 'regulators', 'countries', 'users',
];

export function resetAndSeed() {
  db.exec('PRAGMA foreign_keys = OFF');
  for (const t of TABLES) db.exec(`DROP TABLE IF EXISTS ${t}`);
  db.exec('PRAGMA foreign_keys = ON');
  initSchema();
  return seedAll();
}

export function seedAll() {
  const counts: Record<string, number> = {};
  const now = new Date().toISOString();

  // reference
  for (const c of countries) run('INSERT INTO countries (iso_code, name) VALUES (?, ?)', c.iso_code, c.name);
  const countryId = (iso: string) => get<{ id: number }>('SELECT id FROM countries WHERE iso_code = ?', iso)!.id;

  for (const r of regulators) run('INSERT INTO regulators (country_id, name, short_name, website) VALUES (?, ?, ?, ?)', countryId(r.country), r.name, r.short_name, r.website);
  const regulatorId = (short: string) => get<{ id: number }>('SELECT id FROM regulators WHERE short_name = ?', short)!.id;

  for (const s of sources) {
    run(`INSERT INTO sources (register_code, title, publisher, jurisdiction, source_type, url, published_date, retrieved_date, license_notes, update_frequency)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      s.register_code, s.title, s.publisher, s.jurisdiction, s.source_type, s.url, s.published_date, s.retrieved_date, s.license_notes, s.update_frequency);
    const sid = get<{ id: number }>('SELECT id FROM sources WHERE register_code = ?', s.register_code)!.id;
    for (const d of s.documents) {
      run('INSERT INTO source_documents (source_id, title, url, doc_type, published_date, notes) VALUES (?, ?, ?, ?, ?, ?)',
        sid, d.title, d.url, d.doc_type, d.published_date, d.notes);
    }
  }
  const sourceId = (code: string) => get<{ id: number }>('SELECT id FROM sources WHERE register_code = ?', code)!.id;
  const docId = (key: string) => {
    const r = get<{ id: number }>('SELECT id FROM source_documents WHERE title LIKE ?', `%${key}%`);
    return r?.id ?? null;
  };
  const docByKey = new Map<string, number>();
  for (const s of sources) for (const d of s.documents) {
    docByKey.set(d.key, get<{ id: number }>('SELECT id FROM source_documents WHERE url = ? AND title = ?', d.url, d.title)?.id ?? 0);
  }

  for (const c of categories) run('INSERT INTO categories (slug, name, description, icon) VALUES (?, ?, ?, ?)', c.slug, c.name, c.description, c.icon);
  const categoryId = (slug: string) => get<{ id: number }>('SELECT id FROM categories WHERE slug = ?', slug)!.id;

  // brands & manufacturers
  const brandNames = new Set(products.map(p => p.brand));
  const manuNames = new Set(products.map(p => p.manufacturer));
  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  for (const b of brandNames) run('INSERT INTO brands (name, slug, country_id) VALUES (?, ?, ?)', b, slugify(b), countryId('IN'));
  for (const m of manuNames) run('INSERT INTO manufacturers (name, slug, country_id) VALUES (?, ?, ?)', m, slugify(m), countryId('IN'));
  const brandId = (name: string) => get<{ id: number }>('SELECT id FROM brands WHERE name = ?', name)!.id;
  const manuId = (name: string) => get<{ id: number }>('SELECT id FROM manufacturers WHERE name = ?', name)!.id;

  // ingredients
  for (const ing of ingredients) {
    run(`INSERT INTO ingredients (name, slug, ins_number, e_number, cas_number, kind, common_uses, description, plain_summary, verification_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'verified')`,
      ing.name, ing.slug, ing.ins_number ?? null, ing.e_number ?? null, ing.cas_number ?? null, ing.kind, ing.common_uses, ing.description, ing.plain_summary);
    const iid = get<{ id: number }>('SELECT id FROM ingredients WHERE slug = ?', ing.slug)!.id;
    for (const syn of ing.synonyms) {
      run('INSERT OR IGNORE INTO ingredient_synonyms (ingredient_id, synonym) VALUES (?, ?)', iid, syn);
    }
    for (const idf of ing.identifiers ?? []) {
      run('INSERT OR IGNORE INTO ingredient_identifiers (ingredient_id, system, value) VALUES (?, ?, ?)', iid, idf.system, idf.value);
    }
  }
  const ingredientId = (slug: string) => get<{ id: number }>('SELECT id FROM ingredients WHERE slug = ?', slug)?.id ?? null;

  // products
  for (const p of products) {
    run(`INSERT INTO products (category_id, brand_id, manufacturer_id, name, slug, description, verification_status, verification_date, last_reviewed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, '2026-11-27', '2026-11-27')`,
      categoryId(p.category), brandId(p.brand), manuId(p.manufacturer), p.name, p.slug, p.description, p.verification_status);
    const pid = get<{ id: number }>('SELECT id FROM products WHERE slug = ?', p.slug)!.id;
    for (const v of p.variants) {
      run(`INSERT INTO product_variants (product_id, name, slug, net_quantity, form, ingredients_label_text)
           VALUES (?, ?, ?, ?, ?, ?)`,
        pid, v.name, v.slug, v.net_quantity ?? null, v.form ?? null, v.label_text ?? null);
      const vid = get<{ id: number }>('SELECT id FROM product_variants WHERE product_id = ? AND slug = ?', pid, v.slug)!.id;
      for (const b of v.barcodes ?? []) {
        run('INSERT INTO barcodes (variant_id, code, verified) VALUES (?, ?, ?)', vid, b.code, b.verified ? 1 : 0);
      }
      let pos = 0;
      for (const l of v.links ?? []) {
        pos += 1;
        const iid = ingredientId(l.ingredient);
        if (!iid) continue;
        run(`INSERT INTO product_ingredients (product_id, variant_id, ingredient_id, position, function, evidence_strength)
             VALUES (?, ?, ?, ?, ?, ?)`,
          pid, vid, iid, pos, l.function ?? null, l.strength);
      }
    }
  }
  counts.products = products.length;
  counts.variants = get<{ n: number }>('SELECT COUNT(*) AS n FROM product_variants')!.n;
  counts.barcodes = get<{ n: number }>('SELECT COUNT(*) AS n FROM barcodes')!.n;

  // regulatory actions + evidence
  for (const a of actions) {
    run(`INSERT INTO regulatory_actions (regulator_id, source_id, source_document_id, event_group, action_type, title, summary, jurisdiction, scope_level, effective_date, published_date, status, verification_status, last_verified_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'verified', '2026-11-27')`,
      regulatorId(a.regulator), sourceId(a.source), a.source_doc ? (docByKey.get(a.source_doc) ?? null) : null,
      a.event_group ?? null, a.action_type, a.title, a.summary, a.jurisdiction, a.scope_level,
      a.effective_date ?? null, a.published_date ?? null, a.status);
    const aid = get<{ id: number }>('SELECT id FROM regulatory_actions WHERE title = ?', a.title)!.id;

    for (const islug of a.affected_ingredients ?? []) {
      const iid = ingredientId(islug);
      if (iid) run('INSERT OR IGNORE INTO affected_ingredients (action_id, ingredient_id, note) VALUES (?, ?, NULL)', aid, iid);
    }
    for (const pslug of a.affected_products ?? []) {
      const prod = get<{ id: number }>('SELECT id FROM products WHERE slug = ?', pslug);
      if (prod) run('INSERT OR IGNORE INTO affected_products (action_id, product_id, variant_id, note) VALUES (?, ?, NULL, NULL)', aid, prod.id);
    }
    for (const e of a.evidence) {
      run(`INSERT INTO evidence_records (claim_type, claim_text, action_id, product_id, ingredient_id, source_id, source_document_id, evidence_strength, verification_status, notes)
           VALUES (?, ?, ?, NULL, NULL, ?, ?, ?, 'verified', ?)`,
        e.claim_type, e.claim_text, aid, sourceId(a.source), a.source_doc ? (docByKey.get(a.source_doc) ?? null) : null, e.strength, e.notes ?? null);
    }
  }
  counts.actions = actions.length;

  // product identity evidence (source S18/S19)
  for (const p of products) {
    const prod = get<{ id: number }>('SELECT id FROM products WHERE slug = ?', p.slug)!;
    run(`INSERT INTO evidence_records (claim_type, claim_text, action_id, product_id, ingredient_id, source_id, evidence_strength, verification_status, notes)
         VALUES ('product_identity', ?, NULL, ?, NULL, ?, ?, 'verified', ?)`,
      `Product identity: ${p.name} is marketed in India by ${p.manufacturer} under the ${p.brand} brand.`,
      prod.id, sourceId(p.verification_source), 'moderate',
      p.verification_source === 'S19'
        ? 'Barcode and label transcription retrieved from Open Food Facts (ODbL) on 2026-11-27.'
        : 'Identity facts compiled from public brand/manufacturer information; label transcription pending admin verification.');
  }

  // users
  const mkUser = (email: string, role: string, display: string) => {
    const hash = bcrypt.hashSync(email === 'admin@truthscan.in' ? 'Truthscan#Admin2026' : 'Truthscan#Demo2026', 10);
    run('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)', email, hash, role);
    const uid = get<{ id: number }>('SELECT id FROM users WHERE email = ?', email)!.id;
    run('INSERT INTO user_profiles (user_id, display_name) VALUES (?, ?)', uid, display);
    if (role !== 'user') run('INSERT INTO admin_roles (user_id, role, granted_by) VALUES (?, ?, NULL)', uid, role);
  };
  mkUser('admin@truthscan.in', 'admin', 'TruthScan Admin');
  mkUser('reviewer@truthscan.in', 'reviewer', 'Verification Reviewer');
  mkUser('demo@truthscan.in', 'user', 'Demo User');

  // import history
  run(`INSERT INTO data_import_history (source_id, import_type, record_count, status, performed_by, notes, created_at)
       VALUES (?, 'api_import', ?, 'completed', NULL, ?, ?)`,
    sourceId('S19'), counts.barcodes, 'Initial Open Food Facts import (Parle, Amul, Britannia product sets).', now);
  run(`INSERT INTO data_import_history (source_id, import_type, record_count, status, performed_by, notes, created_at)
       VALUES (?, 'manual_curation', ?, 'completed', NULL, ?, ?)`,
    sourceId('S18'), counts.products, 'Initial curated dataset: identity records + regulatory evidence.', now);

  counts.ingredient_records = get<{ n: number }>('SELECT COUNT(*) AS n FROM ingredients')!.n;
  counts.evidence_records = get<{ n: number }>('SELECT COUNT(*) AS n FROM evidence_records')!.n;
  counts.sources = get<{ n: number }>('SELECT COUNT(*) AS n FROM sources')!.n;
  return counts;
}

// CLI entry: wipe + reseed
const entry = process.argv[1] ?? '';
const isMain = /seed\.(ts|js)$/.test(entry);
if (isMain) {
  const counts = resetAndSeed();
  console.log('Seed complete:', counts);
}
