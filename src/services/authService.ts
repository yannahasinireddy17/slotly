import { ApiError, apiRequest, isBackendConfigured } from './apiClient';
import { clearSession, getToken, saveToken } from './tokenStorage';

export type AuthMode = 'login' | 'register';

export type AuthenticatedUser = {
  id: string;
  fullName: string;
  email: string;
  role: AuthenticatedRole;
};

export type AuthenticatedRole = 'CUSTOMER' | 'DELIVERY_AGENT' | 'ADMIN';

type AuthResponse = {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  user: AuthenticatedUser;
};

type ProfileResponse = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
};

function normalizeRole(role: string): AuthenticatedRole {
  if (role === 'DELIVERY_AGENT' || role === 'ADMIN') {
    return role;
  }
  return 'CUSTOMER';
}

function decodeJwtRole(token: string): AuthenticatedRole | undefined {
  try {
    const payload = token.split('.')[1];
    if (!payload) {
      return undefined;
    }
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const decoded = decodeBase64(padded);
    const claims = JSON.parse(decoded) as { roles?: string[] };
    if (claims.roles?.includes('ROLE_ADMIN')) return 'ADMIN';
    if (claims.roles?.includes('ROLE_DELIVERY_AGENT')) return 'DELIVERY_AGENT';
    if (claims.roles?.includes('ROLE_CUSTOMER')) return 'CUSTOMER';
  } catch {
    return undefined;
  }
  return undefined;
}

function decodeBase64(value: string): string {
  if (typeof globalThis.atob === 'function') {
    return globalThis.atob(value);
  }
  return '';
}

function mapAuthUser(user: AuthResponse['user']): AuthenticatedUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: normalizeRole(user.role),
  };
}

export async function authenticate(
  mode: AuthMode,
  credentials: { fullName?: string; email: string; password: string },
): Promise<AuthenticatedUser | undefined> {
  if (!isBackendConfigured) {
    throw new ApiError('Slotly API is not configured. Set EXPO_PUBLIC_API_URL before signing in.');
  }

  const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
  const response = await apiRequest<AuthResponse>(endpoint, {
    method: 'POST',
    authenticated: false,
    body: credentials,
  });
  await saveToken(response.accessToken);
  return mapAuthUser(response.user);
}

export async function register(credentials: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<AuthenticatedUser> {
  const user = await authenticate('register', credentials);
  if (!user) {
    throw new Error('Unable to create an account.');
  }
  return user;
}

export async function login(credentials: {
  email: string;
  password: string;
}): Promise<AuthenticatedUser> {
  const user = await authenticate('login', credentials);
  if (!user) {
    throw new Error('Unable to sign in.');
  }
  return user;
}

export async function logout(): Promise<void> {
  await clearSession();
}

export async function getCurrentUser(): Promise<AuthenticatedUser> {
  const profile = await apiRequest<ProfileResponse>('/api/profile', {
    authenticated: true,
  });
  return {
    id: profile.id,
    fullName: profile.fullName,
    email: profile.email,
    role: normalizeRole(profile.role),
  };
}

export async function restoreSession(): Promise<AuthenticatedUser | null> {
  const token = await getToken();
  if (!token) {
    return null;
  }

  try {
    return await getCurrentUser();
  } catch (error) {
    if (error instanceof Error && 'status' in error && (error as { status?: number }).status === 401) {
      await clearSession();
      return null;
    }

    const role = decodeJwtRole(token);
    if (!role) {
      await clearSession();
      return null;
    }
    return {
      id: '',
      fullName: '',
      email: '',
      role,
    };
  }
}
