import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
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
