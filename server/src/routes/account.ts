import { Router } from 'express';
import { all, get, run } from '../db/index.js';
import { requireAuth, attachUser } from '../middleware/auth.js';
import { asyncRoute, HttpError } from '../middleware/errors.js';

export const accountRouter = Router();
accountRouter.use(attachUser);

accountRouter.get('/me/saved', requireAuth, (req, res) => {
  const rows = all(`
    SELECT p.id, p.slug, p.name, p.description, c.name AS category_name, sp.created_at AS saved_at
    FROM saved_products sp
    JOIN products p ON p.id = sp.product_id
    JOIN categories c ON c.id = p.category_id
    WHERE sp.user_id = ?
    ORDER BY sp.created_at DESC`, req.user!.id);
  res.json({ saved: rows });
});

accountRouter.post('/me/saved', requireAuth, (req, res) => {
  const slug = String(req.body?.product_slug ?? '');
  const product = get<{ id: number }>('SELECT id FROM products WHERE slug = ?', slug);
  if (!product) throw new HttpError(404, 'product_not_found');
  run('INSERT OR IGNORE INTO saved_products (user_id, product_id) VALUES (?, ?)', req.user!.id, product.id);
  res.status(201).json({ ok: true });
});

accountRouter.delete('/me/saved/:slug', requireAuth, (req, res) => {
  const product = get<{ id: number }>('SELECT id FROM products WHERE slug = ?', req.params.slug);
  if (!product) throw new HttpError(404, 'product_not_found');
  run('DELETE FROM saved_products WHERE user_id = ? AND product_id = ?', req.user!.id, product.id);
  res.json({ ok: true });
});

accountRouter.get('/me/submissions', requireAuth, (req, res) => {
  const rows = all('SELECT id, submission_type, payload_json, status, created_at, resolved_at, resolution_note FROM user_submissions WHERE user_id = ? ORDER BY created_at DESC', req.user!.id);
  res.json({ submissions: rows });
});
