import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../lib/auth';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await register(email, password, displayName || undefined);
      navigate('/account');
    } catch (err) {
      setError((err as Error).message === 'email_already_registered' ? 'That email is already registered — try signing in.' : 'Registration failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-x flex justify-center py-20">
      <div className="card w-full max-w-md px-8 py-10">
        <div className="text-center">
          <span className="chip mx-auto bg-saffron-50 text-saffron-700">Free forever for core features</span>
          <h1 className="mt-4 font-display text-2xl font-extrabold">Create your TruthScan account</h1>
          <p className="prose-ts mt-2 text-sm">Save products, keep a search trail and submit corrections for verification.</p>
        </div>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label className="label" htmlFor="name">Display name (optional)</label>
            <input id="name" className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required minLength={8} className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          </div>
          {error && <p className="rounded-xl bg-status-safety/10 px-4 py-2.5 text-sm font-medium text-status-safety">{error}</p>}
          <button className="btn-primary w-full py-3 text-sm" disabled={busy}>
            <UserPlus className="h-4 w-4" /> {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-600">
          Already registered? <Link to="/login" className="link-ts font-semibold">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
