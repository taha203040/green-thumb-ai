import { API_BASE_URL } from "./api";

/**
 * Authentication API client.
 *
 * These call the real backend endpoints. The app currently exposes only
 * `/diagnose` and `/chat/stream`; auth endpoints are expected under the same
 * base URL. If the backend has not implemented them yet, the requests will
 * fail with a clear network/HTTP error (no mocked success), which the forms
 * surface to the user.
 */

export type LoginCredentials = {
  email: string;
  password: string;
  rememberMe?: boolean;
};

export type SignupData = {
  name: string;
  email: string;
  password: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type AuthSession = {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
};

const TOKEN_STORAGE_KEY = "agrisense.auth.session";

function jsonHeaders(): HeadersInit {
  return { "Content-Type": "application/json" };
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const message =
      (data as { message?: string } | null)?.message ??
      (data as { detail?: string } | null)?.detail ??
      `Request failed (${res.status})`;
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

function withAuthHeaders(headers: HeadersInit = {}): HeadersInit {
  const session = loadSession();
  if (!session?.accessToken) return headers;
  return { ...headers, Authorization: `Bearer ${session.accessToken}` };
}

export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: jsonHeaders(),
    body: JSON.stringify(credentials),
  });
  const session = await parseJson<AuthSession>(res);
  if (credentials.rememberMe) {
    persistSession(session);
  } else {
    persistSessionTemporary(session);
  }
  return session;
}

export async function signup(data: SignupData): Promise<AuthSession> {
  const res = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: jsonHeaders(),
    body: JSON.stringify(data),
  });
  const session = await parseJson<AuthSession>(res);
  persistSessionTemporary(session);
  return session;
}

export async function logout(): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      headers: withAuthHeaders(),
    });
  } finally {
    clearSession();
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/auth/password-reset`, {
    method: "POST",
    headers: jsonHeaders(),
    body: JSON.stringify({ email }),
  });
  await parseJson<{ message?: string }>(res);
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: withAuthHeaders(),
  });
  return parseJson<AuthUser>(res);
}

// --- Local session persistence (tokens only via HTTP; never logged) ---

function persistSession(session: AuthSession): void {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(session));
  }
}

function persistSessionTemporary(session: AuthSession): void {
  if (typeof sessionStorage !== "undefined") {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(session));
  }
}

export function loadSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(TOKEN_STORAGE_KEY) ?? sessionStorage.getItem(TOKEN_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}
