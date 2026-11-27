#!/usr/bin/env node
// Builds web/src/demo/snapshot.json — the read-only dataset that powers the
// GitHub Pages public demo (VITE_DEMO_MODE=1). Run the API server first:
//   node scripts/build-demo-snapshot.mjs [baseUrl]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.argv[2] ?? 'http://localhost:8080';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, '..', 'web', 'src', 'demo', 'snapshot.json');

async function get(p) {
  const res = await fetch(`${BASE}/api${p}`);
  if (!res.ok) throw new Error(`GET ${p} -> ${res.status}`);
  return res.json();
}

const [categories, products, ingredients, actions, sources_payload, coverage, flagged, quantum_status, quantum_results] = await Promise.all([
  get('/categories'), get('/products'), get('/ingredients'), get('/actions'),
  get('/sources'), get('/coverage'), get('/flagged'), get('/quantum/status'), get('/quantum/results'),
]);

console.log(`products: ${products.products.length} · ingredients: ${ingredients.ingredients.length} · actions: ${actions.actions.length}`);

const reports = {};
for (const p of products.products) {
  reports[p.slug] = await get(`/products/${p.slug}`);
}
console.log(`reports: ${Object.keys(reports).length}`);

const ingredient_details = {};
for (const ing of ingredients.ingredients) {
  ingredient_details[ing.slug] = await get(`/ingredients/${ing.slug}`);
}
console.log(`ingredient details: ${Object.keys(ingredient_details).length}`);

const snapshot = {
  generated_at: new Date().toISOString().slice(0, 10),
  categories: categories.categories,
  products: products.products,
  ingredients: ingredients.ingredients,
  reports,
  ingredient_details,
  actions: actions.actions,
  sources_payload,
  coverage,
  flagged,
  quantum_status,
  quantum_results,
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(snapshot));
console.log(`wrote ${OUT} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);
