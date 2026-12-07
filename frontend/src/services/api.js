import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sgec_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLogin) {
      localStorage.removeItem('sgec_token');
      localStorage.removeItem('sgec_user');
      window.dispatchEvent(new Event('sgec:unauthorized')); // o AuthContext encerra a sessão
    }
    return Promise.reject(error);
  },
);

export function messageOf(error) {
  const message = error?.response?.data?.message;
  if (message) return message;
  if (error?.response) {
    const { status, config } = error.response;
    return `Falha na operação (HTTP ${status} em ${String(config?.method || '').toUpperCase()} ${config?.url || ''}).`;
  }
  if (error?.isAxiosError) return `Não foi possível conectar à API (${API_URL}). Verifique se o backend está rodando.`;
  return error?.message || 'Não foi possível concluir a operação.';
}

export default api;
