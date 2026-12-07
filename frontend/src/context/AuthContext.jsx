import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
const TOKEN_KEY = 'sgec_token';
const USER_KEY = 'sgec_user';

function tokenExpired(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(base64));
    return Boolean(exp) && exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function readSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY));
    if (!token || !user || tokenExpired(token)) {
      clearSession();
      return null;
    }
    return user;
  } catch {
    clearSession();
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('sgec:unauthorized', onUnauthorized);
    return () => window.removeEventListener('sgec:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    // O cadastro grava o e-mail em minúsculas, mas a API compara o texto exato:
    // tenta em minúsculas e, se falhar, como foi digitado (contas criadas direto no banco).
    const typed = email.trim();
    const lower = typed.toLowerCase();
    let response;
    try {
      response = await api.post('/auth/login', { email: lower, password });
    } catch (error) {
      if (typed === lower || error?.response?.status !== 400) throw error;
      response = await api.post('/auth/login', { email: typed, password });
    }
    const { data } = response;
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  // Cadastro público PF/PJ (POST /users cria sempre um usuário com perfil USER) e já entra no sistema.
  const register = useCallback(
    async (payload) => {
      await api.post('/users', payload);
      return login(payload.email, payload.password);
    },
    [login],
  );

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  // Perfis: ADMIN (gestor) e solicitante (qualquer outro perfil, ex.: CLIENT/USER).
  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === 'ADMIN',
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
