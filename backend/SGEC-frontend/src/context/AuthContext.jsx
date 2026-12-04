import React from 'react';

import { createContext, useContext, useMemo, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('sgec_user')); } catch { return null; } });
  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('sgec_token', data.token);
    localStorage.setItem('sgec_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }
  function logout() { localStorage.removeItem('sgec_token'); localStorage.removeItem('sgec_user'); setUser(null); }
  const value = useMemo(() => ({ user, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
