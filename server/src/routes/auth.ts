import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { get, run } from '../db/index.js';
import { signToken, setAuthCookie, requireAuth, TOKEN_COOKIE } from '../middleware/auth.js';
import { HttpError, asyncRoute } from '../middleware/errors.js';

export const authRouter = Router();

const credentialsSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
  displayName: z.string().max(120).optional(),
});

authRouter.post('/auth/register', asyncRoute(async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'invalid_input');
  const { email, password, displayName } = parsed.data;
  const existing = get('SELECT id FROM users WHERE email = ?', email.toLowerCase());
  if (existing) throw new HttpError(409, 'email_already_registered');
  const hash = bcrypt.hashSync(password, 10);
  run('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)', email.toLowerCase(), hash, 'user');
  const user = get<{ id: number; email: string; role: string }>('SELECT id, email, role FROM users WHERE email = ?', email.toLowerCase())!;
  run('INSERT INTO user_profiles (user_id, display_name) VALUES (?, ?)', user.id, displayName ?? email.split('@')[0]);
  const token = signToken(user);
  setAuthCookie(res, token);
  res.status(201).json({ user: { id: user.id, email: user.email, role: user.role, displayName: displayName ?? email.split('@')[0] }, token });
}));

authRouter.post('/auth/login', asyncRoute(async (req, res) => {
  const parsed = credentialsSchema.pick({ email: true, password: true }).safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'invalid_input');
  const { email, password } = parsed.data;
  const user = get<{ id: number; email: string; role: string; password_hash: string }>(
    'SELECT id, email, role, password_hash FROM users WHERE email = ?', email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) throw new HttpError(401, 'invalid_credentials');
  const token = signToken(user);
  setAuthCookie(res, token);
  const profile = get<{ display_name: string | null }>('SELECT display_name FROM user_profiles WHERE user_id = ?', user.id);
  res.json({ user: { id: user.id, email: user.email, role: user.role, displayName: profile?.display_name ?? null }, token });
}));

authRouter.post('/auth/logout', (req, res) => {
  res.clearCookie(TOKEN_COOKIE, { path: '/' });
  res.json({ ok: true });
});

authRouter.get('/auth/me', requireAuth, (req, res) => {
  const user = req.user!;
  const profile = get<{ display_name: string | null }>('SELECT display_name FROM user_profiles WHERE user_id = ?', user.id);
  res.json({ user: { id: user.id, email: user.email, role: user.role, displayName: profile?.display_name ?? null } });
});
