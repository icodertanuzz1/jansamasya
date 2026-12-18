import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jansamasya_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getApiErrorMessage(err, fallback = 'An unexpected error occurred') {
  if (err?.response?.data?.details?.length) {
    return err.response.data.details.map((d) => `${d.path ? d.path + ': ' : ''}${d.message}`).join(' | ');
  }
  return err?.response?.data?.message || err?.message || fallback;
}

export default api;
