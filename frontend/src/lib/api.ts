import axios from 'axios';

export function normalizeApiBase(rawUrl?: string): string {
  const cleaned = (rawUrl || '').trim().replace(/\/+$/, '');
  if (!cleaned) return '/api';
  if (cleaned === '/api' || cleaned.endsWith('/api')) return cleaned;
  return `${cleaned}/api`;
}

const API_BASE = normalizeApiBase(import.meta.env.VITE_API_URL);

export const AUTH_TOKEN_KEY = 'splendor_auth_token';

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const authToken = localStorage.getItem(AUTH_TOKEN_KEY);
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; details?: Array<{ message: string }> }
      | undefined;
    if (data?.details && data.details.length > 0) {
      return `${data.message || 'Validation error'}: ${data.details.map((d) => d.message).join(', ')}`;
    }
    if (data?.message) return data.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
