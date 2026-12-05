'use client';
// Login state. The backend issues a signed bearer token after Telegram login; it lives in
// localStorage (the API is on another origin, so cookies would need cross-site settings).
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { API_URL } from './config';
import type { ApiError, Me } from './types';

const TOKEN_KEY = 'vhb.token';

export class RequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Calls the backend with the login token; throws RequestError with the backend's Uzbek message. */
export async function apiFetch<T>(path: string, init: RequestInit = {}, token = readToken()): Promise<T> {
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body && typeof init.body === 'string') headers.set('Content-Type', 'application/json');
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw new RequestError(0, 'network', "Internet aloqasini tekshiring va qaytadan urinib ko'ring.");
  }
  const body = (await res.json().catch(() => ({}))) as T & Partial<ApiError>;
  if (!res.ok) throw new RequestError(res.status, body.error ?? 'error', body.message ?? 'Xatolik yuz berdi.');
  return body;
}

function readToken() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

type AuthState = {
  /** undefined while the saved login is being checked. */
  me: Me | null | undefined;
  token: string | null;
  login: (token: string, me: Me) => void;
  logout: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<Me | null | undefined>(undefined);

  const refresh = useCallback(async () => {
    const saved = readToken();
    setToken(saved);
    if (!saved) return setMe(null);
    try {
      setMe(await apiFetch<Me>('/api/me', {}, saved));
    } catch (err) {
      // An expired or forged token: forget it. A network error keeps it for the next try.
      if (err instanceof RequestError && err.status === 401) {
        window.localStorage.removeItem(TOKEN_KEY);
        setToken(null);
      }
      setMe(null);
    }
  }, []);

  useEffect(() => {
    // Reads localStorage, which only exists in the browser, once after the first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const value = useMemo<AuthState>(
    () => ({
      me,
      token,
      refresh,
      login: (t, m) => {
        window.localStorage.setItem(TOKEN_KEY, t);
        setToken(t);
        setMe(m);
      },
      logout: () => {
        window.localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setMe(null);
      },
    }),
    [me, token, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth outside AuthProvider');
  return ctx;
}
