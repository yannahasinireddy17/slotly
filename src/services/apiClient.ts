import { getToken } from './tokenStorage';

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 15_000;
let unauthorizedHandler: (() => void) | undefined;
let unauthorizedDispatchPending = false;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const isBackendConfigured = API_BASE_URL.length > 0;

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    authenticated?: boolean;
    timeoutMs?: number;
  } = {},
): Promise<T> {
  if (!isBackendConfigured) {
    throw new ApiError('Set EXPO_PUBLIC_API_URL to connect to the Slotly API.');
  }
  if (!path.startsWith('/')) {
    throw new ApiError('API paths must start with a slash.');
  }

  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.authenticated !== false) {
    const token = await getToken();
    if (!token) {
      throw new ApiError('Your session has expired. Please sign in again.', 401);
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? REQUEST_TIMEOUT_MS,
  );

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('The request timed out. Please try again.');
    }
    throw new ApiError('Unable to reach the Slotly API. Check your connection and try again.');
  } finally {
    clearTimeout(timeout);
  }
  const bodyText = await response.text();
  let responseBody: unknown;
  if (bodyText) {
    try {
      responseBody = JSON.parse(bodyText);
    } catch {
      throw new ApiError(`The API returned an invalid response (${response.status}).`, response.status);
    }
  }

  if (!response.ok) {
    const message = isRecord(responseBody) && typeof responseBody.message === 'string'
      ? responseBody.message
      : `The request failed (${response.status}).`;
    if (response.status === 401) {
      dispatchUnauthorized();
    }
    throw new ApiError(message, response.status);
  }
  if (responseBody === undefined) {
    return undefined as T;
  }
  return responseBody as T;
}

export async function saveAccessToken(token: string): Promise<void> {
  const { saveToken } = await import('./tokenStorage');
  await saveToken(token);
}

export async function clearAccessToken(): Promise<void> {
  const { clearSession } = await import('./tokenStorage');
  await clearSession();
}

export function setUnauthorizedHandler(handler: (() => void) | undefined): void {
  unauthorizedHandler = handler;
}

function dispatchUnauthorized(): void {
  if (unauthorizedDispatchPending) {
    return;
  }
  unauthorizedDispatchPending = true;
  unauthorizedHandler?.();
  setTimeout(() => {
    unauthorizedDispatchPending = false;
  }, 250);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
