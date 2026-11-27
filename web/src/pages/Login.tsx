import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../lib/auth';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' || user.role === 'reviewer' ? '/admin' : '/account');
    } catch (err) {
      setError((err as Error).message === 'invalid_credentials' ? 'Email or password is incorrect.' : 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-x flex justify-center py-20">
      <div className="card w-full max-w-md px-8 py-10">
        <div className="text-center">
          <span className="chip mx-auto bg-verify-50 text-verify-700">Welcome back</span>
          <h1 className="mt-4 font-display text-2xl font-extrabold">Sign in to TruthScan</h1>
          <p className="prose-ts mt-2 text-sm">
            Searching and product reports never require an account. Sign in to save products and submit corrections.
          </p>
        </div>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required minLength={8} className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          {error && <p className="rounded-xl bg-status-safety/10 px-4 py-2.5 text-sm font-medium text-status-safety">{error}</p>}
          <button className="btn-primary w-full py-3 text-sm" disabled={busy}>
            <LogIn className="h-4 w-4" /> {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-600">
          New here? <Link to="/register" className="link-ts font-semibold">Create an account</Link>
        </p>
        <p className="mt-4 rounded-xl bg-surface px-4 py-2.5 text-center text-[11px] text-ink-600">
          Demo accounts: <code>demo@truthscan.in</code> / <code>admin@truthscan.in</code> — password <code>Truthscan#Demo2026</code> (admin: <code>Truthscan#Admin2026</code>)
        </p>
      </div>
    </div>
  );
}
