import axios from 'axios';

export const TOKEN_KEY = 'sica_token';
export const USER_KEY = 'sica_user';

// En la web se usa el proxy /api (mismo dominio). En la app móvil (Capacitor)
// se define VITE_API_URL con la URL HTTPS pública de la API.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.startsWith('/login')) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export function parseApiError(error, fallback = 'Ocurrió un error inesperado.') {
  const data = error?.response?.data;
  if (!data) return fallback;
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((item) => item.message).join(' ');
  }
  return data.message || fallback;
}

export default api;
