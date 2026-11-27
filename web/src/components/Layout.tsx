import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, ScanLine, FlaskConical, LayoutDashboard, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../lib/auth';

const nav = [
  { to: '/search', label: 'Search' },
  { to: '/scan', label: 'Scan' },
  { to: '/compare', label: 'Compare' },
  { to: '/sources', label: 'Sources' },
  { to: '/coverage', label: 'Coverage' },
  { to: '/methodology', label: 'Methodology' },
  { to: '/quantum', label: 'Quantum Lab' },
];

export function Layout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-white/85 backdrop-blur-lg">
        <div className="container-x flex h-[4.25rem] items-center justify-between gap-4">
          <Link to="/" aria-label="TruthScan home" onClick={() => setOpen(false)}>
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                    isActive ? 'bg-verify-50 text-verify-800' : 'text-ink-700 hover:bg-ink-900/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                {(user.role === 'admin' || user.role === 'reviewer') && (
                  <Link to="/admin" className="btn-ghost hidden px-4 py-2 text-sm sm:inline-flex">
                    <LayoutDashboard className="h-4 w-4" /> Admin
                  </Link>
                )}
                <Link to="/account" className="btn-ghost px-4 py-2 text-sm">
                  <UserIcon className="h-4 w-4" /> <span className="hidden sm:inline">{user.displayName ?? 'Account'}</span>
                </Link>
                <button
                  className="btn-ghost px-3 py-2 text-sm"
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                  aria-label="Log out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-dark px-5 py-2.5 text-sm">
                <LogIn className="h-4 w-4" /> Sign in
              </Link>
            )}
            <button className="btn-ghost p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-line bg-white px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-2.5 text-sm font-semibold ${isActive ? 'bg-verify-50 text-verify-800' : 'text-ink-800'}`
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

      <footer className="mt-20 border-t border-line bg-ink-950 text-verify-100/80">
        <div className="container-x grid gap-10 py-14 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-verify-100/70">
              Know What You Use. Know What You Consume. Evidence-backed product intelligence for India —
              with every claim traceable to its source.
            </p>
            <p className="mt-4 text-xs text-verify-100/50">
              TruthScan is an information platform, not a medical or legal authority. It never issues safety scores.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Explore</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="hover:text-white transition" to="/search">Product search</Link></li>
              <li><Link className="hover:text-white transition" to="/scan">Barcode scanner</Link></li>
              <li><Link className="hover:text-white transition" to="/upload">Photo &amp; label OCR</Link></li>
              <li><Link className="hover:text-white transition" to="/compare">Compare products</Link></li>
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
          <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-verify-100/50 sm:flex-row">
            <p>© {new Date().getFullYear()} TruthScan. Built for India-first consumer safety transparency.</p>
            <p className="flex items-center gap-2">
              <ScanLine className="h-3.5 w-3.5" />
              <span>A barcode identifies a pack — it never proves a product is safe.</span>
            </p>
            <p className="flex items-center gap-2">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Quantum Lab is simulated &amp; research-only.</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
