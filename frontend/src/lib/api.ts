import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ebd_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refresh = localStorage.getItem('ebd_refresh_token');
      if (refresh) {
        try {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh/`, { refresh });
          const newAccess = res.data.access;
          localStorage.setItem('ebd_access_token', newAccess);
          if (res.data.refresh) {
            localStorage.setItem('ebd_refresh_token', res.data.refresh);
          }
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return api(originalRequest);
        } catch {
          localStorage.removeItem('ebd_access_token');
          localStorage.removeItem('ebd_refresh_token');
          localStorage.removeItem('ebd_user');
        }
      }
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(err: unknown, fallback = 'Request failed. Please try again.'): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return 'Cannot reach the Energy BD server. Please check your internet connection.';
    }
    const data = err.response.data;
    if (typeof data === 'string') return data;
    if (data?.detail) return String(data.detail);
    if (data && typeof data === 'object') {
      const firstKey = Object.keys(data)[0];
      if (firstKey) {
        const val = (data as Record<string, unknown>)[firstKey];
        return Array.isArray(val) ? String(val[0]) : String(val);
      }
    }
  }
  return fallback;
}

export function extractFieldErrors(err: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (!axios.isAxiosError(err) || !err.response?.data || typeof err.response.data !== 'object') {
    return result;
  }
  const data = err.response.data as Record<string, unknown>;
  for (const [key, val] of Object.entries(data)) {
    if (key === 'detail') continue;
    if (Array.isArray(val) && val.length > 0) {
      result[key] = String(val[0]);
    } else if (typeof val === 'string') {
      result[key] = val;
    }
  }
  return result;
}
