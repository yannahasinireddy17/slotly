import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { setUnauthorizedHandler } from '../services/apiClient';
import {
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  restoreSession,
  type AuthenticatedRole,
  type AuthenticatedUser,
} from '../services/authService';
import { clearSession, getToken } from '../services/tokenStorage';

type AuthContextValue = {
  user: AuthenticatedUser | null;
  token: string | null;
  role: AuthenticatedRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionExpiredMessage: string;
  login: (credentials: { email: string; password: string }) => Promise<AuthenticatedUser>;
  register: (credentials: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<AuthenticatedUser>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  clearSessionExpiredMessage: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState('');

  const clearUnauthorizedSession = useCallback(async () => {
    await clearSession();
    setToken(null);
    setUser(null);
    setSessionExpiredMessage('Your session expired. Please sign in again.');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void clearUnauthorizedSession();
    });
    return () => setUnauthorizedHandler(undefined);
  }, [clearUnauthorizedSession]);

  const restore = useCallback(async () => {
    setIsLoading(true);
    try {
      const restoredUser = await restoreSession();
      setUser(restoredUser);
      setToken(restoredUser ? await getToken() : null);
      setSessionExpiredMessage('');
    } catch {
      await clearSession();
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void restore();
    }, 0);
    return () => clearTimeout(timer);
  }, [restore]);

  const login = useCallback(async (credentials: { email: string; password: string }) => {
    const authenticatedUser = await loginRequest(credentials);
    setUser(authenticatedUser);
    setToken(await getToken());
    setSessionExpiredMessage('');
    return authenticatedUser;
  }, []);

  const register = useCallback(async (credentials: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) => {
    const authenticatedUser = await registerRequest(credentials);
    setUser(authenticatedUser);
    setToken(await getToken());
    setSessionExpiredMessage('');
    return authenticatedUser;
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
    setToken(null);
    setSessionExpiredMessage('');
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    role: user?.role ?? null,
    isAuthenticated: user !== null,
    isLoading,
    sessionExpiredMessage,
    login,
    register,
    logout,
    restoreSession: restore,
    clearSessionExpiredMessage: () => setSessionExpiredMessage(''),
  }), [isLoading, login, logout, register, restore, sessionExpiredMessage, token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
