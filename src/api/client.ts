import type { ErrorResponse } from '../types';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  status: number;
  details: string[];

  constructor(status: number, message: string, details: string[] = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function getToken(): string | null {
  try {
    const rawLocal = localStorage.getItem('fstracker_auth');
    if (rawLocal) return JSON.parse(rawLocal).token as string;
    const rawSession = sessionStorage.getItem('fstracker_auth');
    if (rawSession) return JSON.parse(rawSession).token as string;
  } catch {
    // ignore
  }
  return null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const err = data as ErrorResponse | null;
    throw new ApiError(
      response.status,
      err?.error ?? 'Erreur serveur',
      err?.details ?? [text || response.statusText]
    );
  }

  return data as T;
}

export async function apiUpload<T>(
  path: string,
  formData: FormData
): Promise<T> {
  const token = getToken();
  const headers = new Headers();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const err = data as ErrorResponse | null;
    throw new ApiError(
      response.status,
      err?.error ?? 'Erreur serveur',
      err?.details ?? [text || response.statusText]
    );
  }

  return data as T;
}
