import axios from 'axios';
import mockApi from './mockApi';

const useMock = import.meta.env.VITE_USE_MOCK === 'true';
const BACKEND_ORIGIN = import.meta.env.VITE_API_ORIGIN || 'http://localhost:8000';
const API_BASE_URL = `${BACKEND_ORIGIN}/api/`;

let api;

if (useMock) {
  console.info('Using mock API (VITE_USE_MOCK=true)');
  api = mockApi;
} else {
  api = axios.create({ baseURL: API_BASE_URL });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  }, error => Promise.reject(error));

  api.interceptors.response.use(
    response => response,
    async (error) => {
      const originalRequest = error.config;
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          const refresh = localStorage.getItem('refresh_token');
          if (refresh) {
            const res = await axios.post(`${API_BASE_URL}auth/refresh/`, { refresh });
            localStorage.setItem('access_token', res.data.access);
            originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
            return api(originalRequest);
          }
        } catch {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      }
      return Promise.reject(error);
    }
  );
}

export default api;
export { API_BASE_URL, BACKEND_ORIGIN, useMock };
