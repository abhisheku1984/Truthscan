import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from './api';

export type AuthUser = { id: number; email: string; role: string; phone: string | null; displayName: string | null };

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (email: string, password: string, displayName?: string) => Promise<AuthUser>;
  requestOtp: (phone: string) => Promise<{ dev_otp?: string | null; message?: string }>;
  verifyOtp: (phone: string, code: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  login: async () => {
    throw new Error('not ready');
  },
  register: async () => {
    throw new Error('not ready');
  },
  requestOtp: async () => {
    throw new Error('not ready');
  },
  verifyOtp: async () => {
    throw new Error('not ready');
  },
  logout: async () => undefined,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ user: AuthUser }>('/auth/me')
      .then((r) => setUser(r.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const r = await api.post<{ user: AuthUser }>('/auth/login', { email, password });
    setUser(r.user);
    return r.user;
  };

  const register = async (email: string, password: string, displayName?: string) => {
    const r = await api.post<{ user: AuthUser }>('/auth/register', { email, password, displayName });
    setUser(r.user);
    return r.user;
  };

  const requestOtp = async (phone: string) => {
    const r = await api.post<{ dev_otp?: string; message?: string }>('/auth/otp/request', { phone });
    return { dev_otp: r.dev_otp ?? null, message: r.message };
  };

  const verifyOtp = async (phone: string, code: string) => {
    const r = await api.post<{ user: AuthUser }>('/auth/otp/verify', { phone, code });
    setUser(r.user);
    return r.user;
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, requestOtp, verifyOtp, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
