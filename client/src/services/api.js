import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL 
    ? `${import.meta.env.VITE_API_URL}/api`
    : '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('salonperks_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to catch unauthorized states
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If token expired on protected routes, clear
      const isAuthRoute = error.config.url.includes('/auth/login') || error.config.url.includes('/customer/');
      if (!isAuthRoute && localStorage.getItem('salonperks_token')) {
        localStorage.removeItem('salonperks_token');
        localStorage.removeItem('salonperks_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
