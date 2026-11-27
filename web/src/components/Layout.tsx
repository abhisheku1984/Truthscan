import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut, User as UserIcon, ShieldAlert, Sparkles } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../lib/auth';
import { DEMO_MODE } from '../lib/api';

const nav = [
  { to: '/search', label: 'Search' },
  { to: '/scan', label: 'Scan' },
  { to: '/banned', label: 'Banned & Alerts' },
  { to: '/compare', label: 'Compare' },
  { to: '/sources', label: 'Sources' },
  { to: '/coverage', label: 'Coverage' },
  { to: '/quantum', label: 'Quantum Lab' },
];

const TICKER_ITEMS = [
  '📱 Sign in with your mobile number — one OTP and you\'re in',
  '🔍 Scan any barcode to get an evidence-backed product report',
  '⚠️ A missing alert is NOT proof of safety',
  '🌏 A foreign ban is not automatically an Indian ban',
  '💊 Never stop or change a medicine without consulting your doctor',
  '🧾 Every claim in TruthScan is dated, scoped and traceable to its source',
  '🚨 Check "Banned & Alerts" for products banned or recalled at any time',
  '🔬 TruthScan never issues safety scores — regulators don\'t either',
];

function Ticker() {
  const row = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {TICKER_ITEMS.map((t) => (
        <span key={t} className="text-[12.5px] font-semibold tracking-wide text-white/85">{t}</span>
      ))}
    </div>
  );
  return (
    <div className="relative z-50 overflow-hidden bg-gradient-to-r from-verify-600 via-verify-500 to-saffron-600 py-2">
      <div className="ticker-track flex w-max items-center">
        {row}
        {row}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-verify-600 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-saffron-600 to-transparent" />
    </div>
  );
}

export function Layout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col">
      <Ticker />

      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/92 backdrop-blur-xl">
        <div className="container-x flex h-[4.25rem] items-center justify-between gap-4">
          <Link to="/" aria-label="TruthScan home" onClick={() => setOpen(false)}>
            <Logo light />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                    isActive ? 'bg-verify-500/20 text-verify-200' : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {DEMO_MODE && (
              <span className="chip hidden bg-saffron-500/15 text-saffron-200 ring-1 ring-saffron-500/25 sm:inline-flex">
                <Sparkles className="h-3 w-3" /> Public demo
              </span>
            )}
            {user && (user.role === 'admin' || user.role === 'reviewer') && (
              <Link to="/admin" className="btn hidden border border-white/15 bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/15 sm:inline-flex">
                <LayoutDashboard className="h-4 w-4" /> Admin
              </Link>
            )}
            {user && (
              <Link to="/account" className="btn border border-white/15 bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/15">
                <UserIcon className="h-4 w-4" /> <span className="hidden sm:inline">{user.displayName ?? 'Account'}</span>
              </Link>
            )}
            {user && (
              <button
                className="btn border border-white/15 bg-white/10 px-3 py-2 text-sm text-white hover:bg-status-safety/70"
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
            <button className="btn border border-white/15 bg-white/10 p-2 text-white lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-white/10 bg-ink-900 px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-2.5 text-sm font-semibold ${isActive ? 'bg-verify-500/20 text-verify-200' : 'text-white/85'}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-20 border-t border-white/10 bg-ink-950 text-verify-100/75">
        <div className="container-x grid gap-10 py-14 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-verify-100/65">
              Know What You Use. Know What You Consume. Evidence-backed product intelligence for India —
              with every claim traceable to its source.
            </p>
            <p className="mt-4 text-xs text-verify-100/45">
              TruthScan is an information platform, not a medical or legal authority. It never issues safety scores.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Explore</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="hover:text-white transition" to="/search">Product search</Link></li>
              <li><Link className="hover:text-white transition" to="/scan">Barcode scanner</Link></li>
              <li><Link className="hover:text-white transition" to="/upload">Photo &amp; label OCR</Link></li>
              <li><Link className="hover:text-white transition" to="/banned">Banned &amp; alerted products</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Trust &amp; transparency</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="hover:text-white transition" to="/sources">Source register</Link></li>
              <li><Link className="hover:text-white transition" to="/methodology">Methodology</Link></li>
              <li><Link className="hover:text-white transition" to="/coverage">Coverage &amp; limits</Link></li>
              <li><Link className="hover:text-white transition" to="/quantum">Quantum Lab (experimental)</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Categories</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="hover:text-white transition" to="/search?category=food">Food &amp; Beverages</Link></li>
              <li><Link className="hover:text-white transition" to="/search?category=medicine">Medicines</Link></li>
              <li><Link className="hover:text-white transition" to="/search?category=cosmetics">Cosmetics &amp; Personal Care</Link></li>
              <li><Link className="hover:text-white transition" to="/search?category=supplements">Health Supplements</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-verify-100/45 sm:flex-row">
            <p>© {new Date().getFullYear()} TruthScan. Built for India-first consumer safety transparency.</p>
            <p className="flex items-center gap-2">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>A barcode identifies a pack — it never proves a product is safe.</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
