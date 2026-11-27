import { all } from '../db/index.js';

export type SearchResult = {
  type: 'product' | 'ingredient' | 'barcode';
  match: 'exact' | 'possible';
  match_confidence: 'high' | 'medium' | 'low';
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  category: string | null;
  snippet: string | null;
};

export function search(q: string, category?: string, limit = 30) {
  const query = q.trim();
  if (!query) return { query, exact: [], possible: [], ingredient_hits: [] };

  const catFilter = category ? 'AND c.slug = ?' : '';
  const catParams = category ? [category] : [];

  // barcode exact
  const barcodeHits = all<Record<string, unknown>>(`
    SELECT b.code, v.name AS variant_name, p.id, p.slug, p.name, c.name AS category_name
    FROM barcodes b JOIN product_variants v ON v.id = b.variant_id
    JOIN products p ON p.id = v.product_id JOIN categories c ON c.id = p.category_id
    WHERE b.code = ? ${catFilter}`, query, ...catParams);

  const exactProducts = all<Record<string, unknown>>(`
    SELECT p.id, p.slug, p.name, p.description, c.name AS category_name, c.slug AS category_slug, b.name AS brand_name, m.name AS manufacturer_name
    FROM products p JOIN categories c ON c.id = p.category_id
    LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN manufacturers m ON m.id = p.manufacturer_id
    WHERE (LOWER(p.name) LIKE ? OR LOWER(b.name) = ?) ${catFilter}
    ORDER BY LENGTH(p.name) LIMIT ?`, `${query.toLowerCase()}%`, query.toLowerCase(), ...catParams, limit);

  const possibleProducts = all<Record<string, unknown>>(`
    SELECT p.id, p.slug, p.name, p.description, c.name AS category_name, c.slug AS category_slug, b.name AS brand_name, m.name AS manufacturer_name
    FROM products p JOIN categories c ON c.id = p.category_id
    LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN manufacturers m ON m.id = p.manufacturer_id
    WHERE (LOWER(p.name) LIKE ? OR LOWER(b.name) LIKE ? OR LOWER(m.name) LIKE ?) ${catFilter}
      AND p.id NOT IN (SELECT p2.id FROM products p2 WHERE LOWER(p2.name) LIKE ?)
    ORDER BY LENGTH(p.name) LIMIT ?`, `%${query.toLowerCase()}%`, `%${query.toLowerCase()}%`, `%${query.toLowerCase()}%`, ...catParams, `${query.toLowerCase()}%`, limit);

  const ingredientHits = all<Record<string, unknown>>(`
    SELECT i.id, i.slug, i.name, i.kind, i.plain_summary, i.e_number, i.ins_number
    FROM ingredients i
    WHERE LOWER(i.name) LIKE ? OR LOWER(i.slug) LIKE ?
       OR i.id IN (SELECT ingredient_id FROM ingredient_synonyms WHERE LOWER(synonym) LIKE ?)
    LIMIT ?`, `%${query.toLowerCase()}%`, `%${query.toLowerCase()}%`, `%${query.toLowerCase()}%`, 10);

  const exact: SearchResult[] = [];
  const possible: SearchResult[] = [];

  for (const b of barcodeHits) {
    exact.push({
      type: 'barcode', match: 'exact', match_confidence: 'high', id: b.id as number, slug: b.slug as string,
      title: b.name as string, subtitle: `Barcode ${b.code} · ${b.variant_name}`, category: b.category_name as string, snippet: null,
    });
  }
  for (const p of exactProducts) {
    exact.push({
      type: 'product', match: 'exact', match_confidence: 'high', id: p.id as number, slug: p.slug as string,
      title: p.name as string,
      subtitle: [p.brand_name, p.manufacturer_name].filter(Boolean).join(' · '),
      category: p.category_name as string,
      snippet: (p.description as string)?.slice(0, 160) ?? null,
    });
  }
  for (const p of possibleProducts) {
    possible.push({
      type: 'product', match: 'possible', match_confidence: 'medium', id: p.id as number, slug: p.slug as string,
      title: p.name as string,
      subtitle: [p.brand_name, p.manufacturer_name].filter(Boolean).join(' · '),
      category: p.category_name as string,
      snippet: (p.description as string)?.slice(0, 160) ?? null,
    });
  }

  return { query, exact, possible, ingredient_hits: ingredientHits };
}
