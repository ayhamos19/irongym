import axios from 'axios';

// In dev, Vite proxies /api to localhost:4000 (see vite.config.js).
// In production, set VITE_API_URL to your deployed backend, e.g. https://irongym-tcur.onrender.com
const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';
export const UPLOADS_BASE = import.meta.env.VITE_API_URL || '';

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('irongym_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function extractError(err, fallback = 'Une erreur est survenue.') {
  const data = err?.response?.data;
  if (!data) return [fallback];
  if (data.errors?.length) return data.errors;
  if (data.error) return [data.error];
  return [fallback];
}
