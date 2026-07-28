import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, Admin } from '../lib/api';

interface AuthContextValue {
  admin: Admin | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Admin>('/api/auth/me').then(setAdmin).catch(() => setAdmin(null)).finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const a = await api.post<Admin>('/api/auth/login', { email, password });
    setAdmin(a);
  }

  async function logout() {
    await api.post('/api/auth/logout');
    setAdmin(null);
  }

  return <AuthContext.Provider value={{ admin, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
