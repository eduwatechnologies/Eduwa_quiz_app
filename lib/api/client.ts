import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, STORAGE_KEYS } from '@/lib/api/config';
import { ApiError, RefreshResponse } from '@/lib/api/types';

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions extends Omit<RequestInit, 'body'> {
  method?: RequestMethod;
  body?: BodyInit | object;
  headers?: Record<string, string>;
  skipAuth?: boolean;
  skipRefresh?: boolean;
}

type AuthStateListener = (state: { isAuthenticated: boolean }) => void;

let accessToken: string | null = null;
let refreshToken: string | null = null;
let tokenExpiry: number | null = null;
let refreshPromise: Promise<void> | null = null;
const authListeners = new Set<AuthStateListener>();

export function addAuthListener(listener: AuthStateListener): () => void {
  authListeners.add(listener);
  listener({ isAuthenticated: !!accessToken });
  return () => {
    authListeners.delete(listener);
  };
}

export async function loadTokens(): Promise<void> {
  const [storedAccess, storedRefresh, storedExpiry] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.accessToken),
    AsyncStorage.getItem(STORAGE_KEYS.refreshToken),
    AsyncStorage.getItem(STORAGE_KEYS.tokenExpiry),
  ]);
  accessToken = storedAccess;
  refreshToken = storedRefresh;
  tokenExpiry = storedExpiry ? Number(storedExpiry) : null;
  authListeners.forEach((l) => l({ isAuthenticated: !!accessToken }));
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function getRefreshToken(): string | null {
  return refreshToken;
}

export async function saveTokens(access: string, refresh: string, expiresAt?: string): Promise<void> {
  accessToken = access;
  refreshToken = refresh;
  tokenExpiry = expiresAt ? Date.parse(expiresAt) : null;
  const ops: Array<Promise<unknown>> = [
    AsyncStorage.setItem(STORAGE_KEYS.accessToken, access),
    AsyncStorage.setItem(STORAGE_KEYS.refreshToken, refresh),
  ];
  if (tokenExpiry) {
    ops.push(AsyncStorage.setItem(STORAGE_KEYS.tokenExpiry, String(tokenExpiry)));
  }
  await Promise.all(ops);
  authListeners.forEach((l) => l({ isAuthenticated: true }));
}

export async function clearTokens(): Promise<void> {
  accessToken = null;
  refreshToken = null;
  tokenExpiry = null;
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.accessToken,
    STORAGE_KEYS.refreshToken,
    STORAGE_KEYS.tokenExpiry,
  ]);
  authListeners.forEach((l) => l({ isAuthenticated: false }));
}

function isTokenExpired(): boolean {
  if (!tokenExpiry) return false;
  return Date.now() >= tokenExpiry - 30_000;
}

async function refreshAccessToken(): Promise<string> {
  if (!refreshToken) throw new ApiError(401, 'No refresh token available');

  if (refreshPromise) {
    await refreshPromise;
    if (accessToken) return accessToken;
    throw new ApiError(401, 'Failed to refresh token');
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        const error = await parseError(response);
        throw error;
      }

      const data = (await response.json()) as RefreshResponse;
      await saveTokens(data.accessToken, data.refreshToken, data.expiresAt);
    } catch (err) {
      await clearTokens();
      throw err;
    } finally {
      refreshPromise = null;
    }
  })();

  await refreshPromise;
  if (!accessToken) throw new ApiError(401, 'Failed to refresh token');
  return accessToken;
}

async function parseError(response: Response): Promise<ApiError> {
  let errorBody: unknown;
  try {
    errorBody = await response.json();
  } catch {
    errorBody = null;
  }

  if (errorBody && typeof errorBody === 'object' && 'error' in errorBody) {
    const err = errorBody as { error: { message?: string; details?: unknown } };
    return new ApiError(response.status, err.error?.message || response.statusText, err.error?.details as never);
  }

  return new ApiError(response.status, response.statusText);
}

async function buildHeaders(options: RequestOptions, includeAuth: boolean): Promise<HeadersInit> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (options.body && !(options.body instanceof FormData) && !(options.body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json';
  }

  if (includeAuth && accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  return headers;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { skipAuth = false, skipRefresh = false, body, ...rest } = options;
  const includeAuth = !skipAuth;

  const headers = await buildHeaders({ ...rest, body }, includeAuth);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    body: body && typeof body === 'object' && !(body instanceof FormData) && !(body instanceof URLSearchParams)
      ? JSON.stringify(body)
      : body,
  });

  if (!response.ok) {
    if (response.status === 401 && includeAuth && !skipRefresh && refreshToken) {
      try {
        await refreshAccessToken();
      } catch {
        throw new ApiError(401, 'Authentication expired. Please sign in again.');
      }

      const newHeaders = await buildHeaders({ ...rest, body }, true);
      const retryResponse = await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        headers: newHeaders,
        body: body && typeof body === 'object' && !(body instanceof FormData) && !(body instanceof URLSearchParams)
          ? JSON.stringify(body)
          : body,
      });

      if (!retryResponse.ok) {
        throw await parseError(retryResponse);
      }

      return (await retryResponse.json()) as T;
    }

    throw await parseError(response);
  }

  const text = await response.text();
  if (!text) return null as T;
  return (JSON.parse(text) as T) ?? (null as T);
}

export async function apiFetchWithAuth<T>(path: string, options: Omit<RequestOptions, 'skipAuth'> = {}): Promise<T> {
  return apiFetch<T>(path, { ...options, skipAuth: false });
}

export async function apiFetchNoAuth<T>(path: string, options: Omit<RequestOptions, 'skipAuth'> = {}): Promise<T> {
  return apiFetch<T>(path, { ...options, skipAuth: true });
}

export type { AuthStateListener };
