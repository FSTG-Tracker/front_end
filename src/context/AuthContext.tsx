import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { login as loginApi } from '../api/auth';
import type { AuthUser, UserRole } from '../types';

const STORAGE_KEY = 'fstracker_auth';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadUser(): AuthUser | null {
  try {
    const rawLocal = localStorage.getItem(STORAGE_KEY);
    if (rawLocal) return JSON.parse(rawLocal) as AuthUser;
    const rawSession = sessionStorage.getItem(STORAGE_KEY);
    if (rawSession) return JSON.parse(rawSession) as AuthUser;
  } catch {
    // ignore parse errors
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadUser);

  const login = useCallback(
    async (email: string, password: string, remember = true) => {
      const res = await loginApi(email, password);
      const authUser: AuthUser = {
        id: res.id,
        email: res.email,
        nom: res.nom,
        prenom: res.prenom,
        role: res.role,
        token: res.token,
      };
      try {
        if (remember) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
        } else {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
        }
      } catch {
        // ignore storage errors
      }
      setUser(authUser);
    },
    []
  );

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
    setUser(null);
  }, []);

  const hasRole = useCallback(
    (...roles: UserRole[]) => (user ? roles.includes(user.role) : false),
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      login,
      logout,
      hasRole,
    }),
    [user, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
