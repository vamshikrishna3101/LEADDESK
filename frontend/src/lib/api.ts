const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;
  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function isApiError(e: unknown): e is ApiError {
  return e instanceof ApiError;
}

let cachedCsrfToken: string | null = null;

async function fetchCsrfToken(): Promise<string | null> {
  try {
    const res = await fetch(`${BASE_URL}/api/csrf`, { credentials: 'include' });
    const body = await res.json();
    cachedCsrfToken = body.token || null;
    return cachedCsrfToken;
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestInit = {}, isRetry = false): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');

  if (method !== 'GET') {
    if (!cachedCsrfToken) await fetchCsrfToken();
    if (cachedCsrfToken) headers.set('X-XSRF-TOKEN', cachedCsrfToken);
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, method, headers, credentials: 'include' });

  if (res.status === 403 && method !== 'GET' && !isRetry) {
    cachedCsrfToken = null;
    await fetchCsrfToken();
    return request<T>(path, options, true);
  }

  if (res.status === 204) return undefined as T;

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    throw new ApiError(res.status, body?.error || `Request failed (${res.status})`, body?.fields);
  }
  return body as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: 'POST', body: data ? JSON.stringify(data) : undefined }),
  patch: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: 'PATCH', body: data ? JSON.stringify(data) : undefined }),
};

export interface Admin {
  email: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  budgetRange: string;
  message: string | null;
  status: 'NEW' | 'CONTACTED' | 'CLOSED';
  createdAt: string;
}
