import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { z } from 'zod';
import { all, get, run } from '../db/index.js';
import { signToken, setAuthCookie, requireAuth, attachUser, TOKEN_COOKIE } from '../middleware/auth.js';
import { HttpError, asyncRoute } from '../middleware/errors.js';

export const authRouter = Router();
authRouter.use(attachUser);

const credentialsSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
  displayName: z.string().max(120).optional(),
});

function shapeUser(user: { id: number; email: string; role: string; phone?: string | null }) {
  const profile = get<{ display_name: string | null }>('SELECT display_name FROM user_profiles WHERE user_id = ?', user.id);
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    phone: user.phone ?? null,
    displayName: profile?.display_name ?? (user.phone ? `+91 ${user.phone}` : null),
  };
}

// ── Email/password (staff + legacy accounts) ───────────────────────────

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
  res.status(201).json({ user: shapeUser(user), token });
}));

authRouter.post('/auth/login', asyncRoute(async (req, res) => {
  const parsed = credentialsSchema.pick({ email: true, password: true }).safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'invalid_input');
  const { email, password } = parsed.data;
  const user = get<{ id: number; email: string; role: string; phone: string | null; password_hash: string }>(
    'SELECT id, email, role, phone, password_hash FROM users WHERE email = ?', email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) throw new HttpError(401, 'invalid_credentials');
  const token = signToken(user);
  setAuthCookie(res, token);
  res.json({ user: shapeUser(user), token });
}));

// ── Mobile OTP (primary consumer sign-in) ──────────────────────────────
// SMS delivery is provider-pluggable. Default provider is "console": the OTP
// is returned in the API response (dev/demo mode) instead of being sent by
// SMS, so the full flow is testable at zero cost. Configure
// TRUTHSCAN_SMS_PROVIDER=msg91|twilio + keys to deliver real SMS (paid —
// requires product-owner approval before enabling).

const OTP_TTL_MIN = 5;
const OTP_MAX_PER_HOUR = 5;
const OTP_MAX_ATTEMPTS = 5;
const SMS_PROVIDER = process.env.TRUTHSCAN_SMS_PROVIDER ?? 'console';

function normalizePhone(raw: string): string {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  const match = cleaned.match(/^(\+91|91|0)?([6-9]\d{9})$/);
  if (!match) throw new HttpError(400, 'invalid_mobile_number');
  return match[2];
}

function hashCode(phone: string, code: string) {
  return crypto.createHash('sha256').update(`${phone}:${code}:${process.env.TRUTHSCAN_JWT_SECRET ?? 'dev'}`).digest('hex');
}

authRouter.post('/auth/otp/request', asyncRoute(async (req, res) => {
  const parsed = z.object({ phone: z.string().min(10).max(16) }).safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'invalid_input');
  const phone = normalizePhone(parsed.data.phone);

  // rate limit: max OTP_MAX_PER_HOUR requests per phone per hour
  const recent = get<{ n: number }>(
    "SELECT COUNT(*) AS n FROM otp_codes WHERE phone = ? AND created_at > datetime('now', '-1 hour')", phone)!.n;
  if (recent >= OTP_MAX_PER_HOUR) throw new HttpError(429, 'too_many_otp_requests');

  const code = crypto.randomInt(100000, 1000000).toString();
  run(`INSERT INTO otp_codes (phone, code_hash, expires_at) VALUES (?, ?, datetime('now', '+${OTP_TTL_MIN} minutes'))`,
    phone, hashCode(phone, code));

  if (SMS_PROVIDER === 'console') {
    // Dev/demo delivery: the OTP is shown on screen. No SMS is sent — nothing is spent.
    res.json({
      status: 'sent',
      provider: 'console',
      dev_mode: true,
      dev_otp: code,
      expires_in_minutes: OTP_TTL_MIN,
      message: `No SMS gateway configured — your OTP is displayed on this screen (demo mode). It is valid for ${OTP_TTL_MIN} minutes.`,
    });
    return;
  }

  // Real gateways (MSG91 / Twilio / …) plug in here. Kept unimplemented on
  // purpose: paid integrations require explicit product-owner approval + keys.
  throw new HttpError(501, `sms_provider_${SMS_PROVIDER}_not_configured`);
}));

authRouter.post('/auth/otp/verify', asyncRoute(async (req, res) => {
  const parsed = z.object({ phone: z.string().min(10).max(16), code: z.string().min(4).max(8) }).safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'invalid_input');
  const phone = normalizePhone(parsed.data.phone);
  const code = parsed.data.code.trim();

  const record = get<{ id: number; code_hash: string; attempts: number; expires_at: string }>(
    `SELECT id, code_hash, attempts, expires_at FROM otp_codes
     WHERE phone = ? AND consumed_at IS NULL AND expires_at > datetime('now')
     ORDER BY id DESC LIMIT 1`, phone);

  if (!record) throw new HttpError(401, 'otp_expired_or_not_requested');
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    run('UPDATE otp_codes SET consumed_at = datetime(\'now\') WHERE id = ?', record.id);
    throw new HttpError(401, 'too_many_wrong_attempts');
  }

  if (record.code_hash !== hashCode(phone, code)) {
    run('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?', record.id);
    throw new HttpError(401, 'invalid_otp');
  }

  run('UPDATE otp_codes SET consumed_at = datetime(\'now\') WHERE id = ?', record.id);

  // find-or-create the account for this mobile number
  const otpEmail = `${phone}@mobile.truthscan.in`;
  let user = get<{ id: number; email: string; role: string; phone: string | null }>(
    'SELECT id, email, role, phone FROM users WHERE phone = ? OR email = ?', phone, otpEmail);
  if (!user) {
    run('INSERT INTO users (email, password_hash, phone, role) VALUES (?, ?, ?, ?)',
      otpEmail, `otp-${crypto.randomBytes(24).toString('hex')}`, phone, 'user');
    user = get('SELECT id, email, role, phone FROM users WHERE email = ?', otpEmail)!;
    run('INSERT INTO user_profiles (user_id, display_name) VALUES (?, ?)', user.id, `+91 ${phone}`);
  }

  const token = signToken(user);
  setAuthCookie(res, token);
  res.json({ user: shapeUser(user), token, message: 'Signed in with mobile OTP' });
}));

// ── Session ────────────────────────────────────────────────────────────

authRouter.post('/auth/logout', (req, res) => {
  res.clearCookie(TOKEN_COOKIE, { path: '/' });
  res.json({ ok: true });
});

authRouter.get('/auth/me', requireAuth, (req, res) => {
  const row = get<{ id: number; email: string; role: string; phone: string | null }>(
    'SELECT id, email, role, phone FROM users WHERE id = ?', req.user!.id);
  if (!row) throw new HttpError(401, 'authentication_required');
  res.json({ user: shapeUser(row) });
});

// admin lister for otp attempts (kept tiny; full audit view covers writes)
export function _otpStats(phone: string) {
  return all('SELECT id, attempts, expires_at, consumed_at, created_at FROM otp_codes WHERE phone = ? ORDER BY id DESC LIMIT 10', phone);
}
