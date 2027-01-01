import { Capacitor } from '@capacitor/core';

export const DEFAULT_HOSTED_API_URL =
  'https://ais-pre-zdruhrbcnpaxue2qxavp22-714469346607.europe-west2.run.app';

const STORAGE_KEY = 'sc_api_base_url';

export function isNativeMobileApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getNativePlatform(): string {
  try {
    return Capacitor.getPlatform();
  } catch {
    return 'web';
  }
}

export function getApiBaseUrl(): string {
  const saved = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
  if (saved && saved.trim()) {
    return saved.trim().replace(/\/+$/, '');
  }
  if (isNativeMobileApp()) {
    return DEFAULT_HOSTED_API_URL;
  }
  return '';
}

export function setApiBaseUrl(url: string): void {
  if (typeof window === 'undefined') return;
  const cleaned = url.trim().replace(/\/+$/, '');
  if (!cleaned) {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, cleaned);
  }
}

const GEMINI_KEY_STORAGE = 'sc_gemini_api_key';
const DEFAULT_GEMINI_KEY = 'AQ.Ab8RN6I_57VddfduBqbptKilQadXIUvwx5gNtonAW4GX_vzOPA';

export function getGeminiApiKey(): string {
  if (typeof window === 'undefined') return DEFAULT_GEMINI_KEY;
  return localStorage.getItem(GEMINI_KEY_STORAGE) || DEFAULT_GEMINI_KEY;
}

export function setGeminiApiKey(key: string): void {
  if (typeof window === 'undefined') return;
  const cleaned = key.trim();
  if (!cleaned) {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
  } else {
    localStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
  }
}

export function resolveApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const customKey = getGeminiApiKey();
  const headers = new Headers(init?.headers || {});
  if (customKey && !headers.has('x-gemini-api-key')) {
    headers.set('x-gemini-api-key', customKey);
  }
  return fetch(resolveApiUrl(path), {
    ...init,
    headers,
  });
}
