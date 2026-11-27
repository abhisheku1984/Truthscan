import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { Layout } from './components/Layout';
import { Logo } from './components/Logo';
import { HomePage } from './pages/Home';
import { SearchPage } from './pages/Search';
import { ProductPage } from './pages/Product';
import { IngredientPage } from './pages/Ingredient';
import { ComparePage } from './pages/Compare';
import { ScanPage } from './pages/Scan';
import { UploadPage } from './pages/Upload';
import { SourcesPage } from './pages/Sources';
import { CoveragePage } from './pages/Coverage';
import { MethodologyPage } from './pages/Methodology';
import { LoginPage } from './pages/Login';
import { RegisterPage } from './pages/Register';
import { AccountPage } from './pages/Account';
import { AdminPage } from './pages/Admin';
import { QuantumPage } from './pages/Quantum';
import { BannedPage } from './pages/Banned';
import { NotFoundPage } from './pages/NotFound';
import type { ReactNode } from 'react';

function Splash() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink-950">
      <Logo light size={48} />
      <p className="text-sm font-medium text-verify-100/60">Checking your session…</p>
    </div>
  );
}

/** Sign-in gate: every app route requires a signed-in user. */
function RequireUser({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

function RequireRole({ roles, children }: { roles: string[]; children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <RequireUser>
              <Layout />
            </RequireUser>
          }
        >
          <Route index element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/ingredient/:slug" element={<IngredientPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/banned" element={<BannedPage />} />
          <Route path="/sources" element={<SourcesPage />} />
          <Route path="/coverage" element={<CoveragePage />} />
          <Route path="/methodology" element={<MethodologyPage />} />
          <Route path="/quantum" element={<QuantumPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route
            path="/admin/*"
            element={
              <RequireRole roles={['admin', 'reviewer']}>
                <AdminPage />
              </RequireRole>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
