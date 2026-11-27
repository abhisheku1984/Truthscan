import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, KeyRound, Lock, MessageSquare, Smartphone, Sparkles, Zap } from 'lucide-react';
import { Logo } from '../components/Logo';
import { api, DEMO_MODE, ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';

export function LoginPage() {
  const { user, login, verifyOtp, requestOtp } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [showStaff, setShowStaff] = useState(false);
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const digitRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn(resendIn - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  const sendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const r = await requestOtp(cleaned);
      setDevOtp(r.dev_otp ?? null);
      setMessage(r.message ?? 'OTP sent.');
      setStep('otp');
      setResendIn(30);
      setDigits(['', '', '', '', '', '']);
      window.setTimeout(() => digitRefs.current[0]?.focus(), 60);
    } catch (err) {
      setError((err as ApiError).message === 'too_many_otp_requests' ? 'Too many OTP requests. Try again in an hour.' : 'Could not send the OTP. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const submitOtp = async (code: string) => {
    setBusy(true);
    setError(null);
    try {
      await verifyOtp(phone.replace(/\D/g, '').slice(-10), code);
      navigate('/', { replace: true });
    } catch {
      setError('That code is incorrect or expired. Please try again.');
      setDigits(['', '', '', '', '', '']);
      digitRefs.current[0]?.focus();
    } finally {
      setBusy(false);
    }
  };

  const onDigit = (i: number, v: string) => {
    const val = v.replace(/\D/g, '');
    if (!val) {
      const next = [...digits];
      next[i] = '';
      setDigits(next);
      return;
    }
    const next = [...digits];
    val.split('').forEach((ch, k) => {
      if (i + k < 6) next[i + k] = ch;
    });
    setDigits(next);
    const focus = Math.min(i + val.length, 5);
    digitRefs.current[focus]?.focus();
    const code = next.join('');
    if (code.length === 6 && next.every((d) => d)) submitOtp(code);
  };

  const staffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(staffEmail, staffPassword);
      navigate('/', { replace: true });
    } catch {
      setError('Staff sign-in failed. Check the email and password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-950 lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* ── brand panel ─────────────────────────────────────── */}
      <aside className="relative hidden overflow-hidden px-14 py-16 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 hero-dark" aria-hidden />
        <div className="absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-verify-500/30 blur-[120px]" aria-hidden />
        <div className="absolute -right-16 top-0 h-80 w-80 rounded-full bg-saffron-500/25 blur-[110px]" aria-hidden />
        <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-verify-400/20 blur-[100px]" aria-hidden />

        <div className="relative">
          <Logo light size={44} />
        </div>

        <div className="relative">
          <span className="chip bg-white/10 text-verify-200 ring-1 ring-white/15">
            <Sparkles className="h-3.5 w-3.5" /> India-first · Evidence-backed
          </span>
          <h1 className="mt-6 text-balance font-display text-[3.4rem] font-extrabold leading-[1.02] tracking-tight text-white">
            Know what you use.<br />
            <span className="bg-gradient-to-r from-verify-300 via-verify-400 to-saffron-400 bg-clip-text text-transparent">
              Know what you consume.
            </span>
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-verify-100/75">
            Scan any product. See exactly what regulators did — in India and around the world —
            with every claim dated, scoped and traceable to its source. No invented safety scores. Ever.
          </p>

          <div className="mt-8 space-y-3.5">
            {[
              ['📇', 'Banned or recalled at any time? We show the full history — with dates.'],
              ['🌏', 'A foreign ban is never presented as an Indian ban.'],
              ['🔬', 'Insufficient evidence? We say exactly that.'],
            ].map(([emoji, text]) => (
              <div key={text} className="flex items-start gap-3 text-[14px] text-verify-100/85">
                <span className="text-lg leading-none">{emoji}</span>
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-verify-100/45">
          By continuing you agree to use TruthScan as an information platform — not as medical advice.
        </p>
      </aside>

      {/* ── auth panel ──────────────────────────────────────── */}
      <main className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo light size={40} />
          </div>

          {step === 'phone' && (
            <div className="animate-rise">
              <span className="chip bg-verify-500/15 text-verify-300 ring-1 ring-verify-500/25">
                <Smartphone className="h-3.5 w-3.5" /> Step 1 of 2
              </span>
              <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white">
                Sign in with your mobile
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-verify-100/70">
                Enter your mobile number — we'll send a one-time password (OTP) to verify it's you.
              </p>

              <form onSubmit={sendOtp} className="mt-8">
                <label className="label text-verify-100/80" htmlFor="phone">Mobile number</label>
                <div className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/[0.07] p-1.5 shadow-lift focus-within:border-verify-400/60 transition">
                  <span className="pl-3 pr-1 font-display text-lg font-bold text-verify-200">+91</span>
                  <input
                    id="phone"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    placeholder="98765 43210"
                    className="w-full border-0 bg-transparent py-3 text-lg font-semibold tracking-wide text-white placeholder:text-white/25 focus:outline-none"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    autoFocus
                  />
                  <button type="submit" disabled={busy || phone.length !== 10} className="btn shrink-0 bg-gradient-to-r from-verify-500 to-verify-600 px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_24px_-8px_rgba(23,155,105,0.7)] hover:from-verify-400 hover:to-verify-600 active:scale-[0.97]">
                    {busy ? 'Sending…' : 'Send OTP'} <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>

              {error && <p className="mt-4 rounded-xl bg-status-safety/15 px-4 py-2.5 text-sm font-medium text-red-300">{error}</p>}

              <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4">
                <p className="text-xs leading-relaxed text-verify-100/60">
                  <Lock className="mr-1.5 inline h-3.5 w-3.5" />
                  Your number is used only for sign-in and account security. Standard product search never needs an account
                  — but we keep the app signed-in-first to keep the experience simple and safe.
                </p>
              </div>
            </div>
          )}

          {step === 'otp' && (
            <div className="animate-rise">
              <span className="chip bg-saffron-500/15 text-saffron-200 ring-1 ring-saffron-500/25">
                <Zap className="h-3.5 w-3.5" /> Step 2 of 2
              </span>
              <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white">Enter your OTP</h2>
              <p className="mt-2.5 text-[15px] text-verify-100/70">
                Sent to <strong className="text-white">+91 {phone}</strong>{' '}
                <button
                  className="link-ts text-verify-300 decoration-verify-500/40"
                  onClick={() => {
                    setStep('phone');
                    setMessage(null);
                    setDevOtp(null);
                  }}
                >
                  change
                </button>
              </p>

              {devOtp && (
                <div className="mt-5 rounded-2xl border border-saffron-400/30 bg-saffron-500/10 px-5 py-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-saffron-200">
                    <MessageSquare className="mr-1.5 inline h-3.5 w-3.5" />
                    {DEMO_MODE ? 'Public demo OTP' : 'Demo mode — no SMS gateway configured'}
                  </p>
                  <p className="mt-1.5 font-display text-3xl font-extrabold tracking-[0.35em] text-white">{devOtp}</p>
                  <p className="mt-1.5 text-xs text-saffron-100/70">
                    In production this arrives by SMS. Configure <code>TRUTHSCAN_SMS_PROVIDER</code> (MSG91/Twilio — paid, your approval required) to enable real delivery.
                  </p>
                </div>
              )}

              <div className="mt-7 flex justify-between gap-2 sm:gap-3">
                {digits.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => { digitRefs.current[i] = el; }}
                    inputMode="numeric"
                    maxLength={6}
                    value={d}
                    onChange={(e) => onDigit(i, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && !digits[i] && i > 0) digitRefs.current[i - 1]?.focus();
                    }}
                    className="h-16 w-full rounded-2xl border border-white/12 bg-white/[0.07] text-center font-display text-2xl font-extrabold text-white shadow-lift focus:border-verify-400/70 focus:ring-2 focus:ring-verify-500/30 outline-none transition"
                    aria-label={`OTP digit ${i + 1}`}
                  />
                ))}
              </div>

              {error && <p className="mt-4 rounded-xl bg-status-safety/15 px-4 py-2.5 text-sm font-medium text-red-300">{error}</p>}
              {message && !error && <p className="mt-4 text-sm text-verify-200/80">{message}</p>}

              <button
                className="btn mt-6 w-full bg-gradient-to-r from-verify-500 to-verify-600 py-4 text-base font-bold text-white shadow-[0_10px_30px_-8px_rgba(23,155,105,0.7)] hover:from-verify-400 active:scale-[0.98]"
                disabled={busy || digits.some((x) => !x)}
                onClick={() => submitOtp(digits.join(''))}
              >
                {busy ? 'Verifying…' : 'Verify & continue'} <ArrowRight className="h-4 w-4" />
              </button>

              <div className="mt-5 flex items-center justify-between text-xs text-verify-100/60">
                <span>Didn't receive it?</span>
                {resendIn > 0 ? (
                  <span>Resend in {resendIn}s</span>
                ) : (
                  <button className="link-ts text-verify-300 decoration-verify-500/40" onClick={sendOtp}>
                    Resend OTP
                  </button>
                )}
              </div>
            </div>
          )}

          {/* staff sign-in */}
          <div className="mt-10 border-t border-white/10 pt-6">
            <button
              className="flex w-full items-center justify-between text-sm font-semibold text-verify-100/70 hover:text-white transition"
              onClick={() => setShowStaff(!showStaff)}
            >
              <span className="flex items-center gap-2"><KeyRound className="h-4 w-4" /> Staff / reviewer sign-in</span>
              <ChevronDown className={`h-4 w-4 transition ${showStaff ? 'rotate-180' : ''}`} />
            </button>
            {showStaff && (
              <form onSubmit={staffLogin} className="mt-4 space-y-3">
                <input
                  type="email" required placeholder="staff@truthscan.in"
                  className="input border-white/12 bg-white/[0.07] text-white placeholder:text-white/25"
                  value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)}
                />
                <input
                  type="password" required placeholder="Password"
                  className="input border-white/12 bg-white/[0.07] text-white placeholder:text-white/25"
                  value={staffPassword} onChange={(e) => setStaffPassword(e.target.value)}
                />
                <button className="btn w-full border border-white/15 bg-white/10 py-3 text-sm font-bold text-white hover:bg-white/15" disabled={busy}>
                  Sign in with password
                </button>
                <p className="text-[11px] leading-relaxed text-verify-100/50">
                  Demo staff: <code>admin@truthscan.in</code> / <code>Truthscan#Admin2026</code>
                </p>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
