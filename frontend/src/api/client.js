import axios from 'axios';

// The backend address comes from an environment variable (frontend/.env)
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 15000
});

// 1) Request interceptor: runs BEFORE every request and attaches the token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 2) Response interceptor: runs AFTER every response
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const hadToken = !!error.config?.headers?.Authorization;
    // 401 on a request that carried a token = session missing/invalid/expired
    // (a 401 from the login form itself has no token, so it is handled by the login page)
    if (status === 401 && hadToken) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.replace('/login?session=expired');
    }
    return Promise.reject(error);
  }
);

export default api;
