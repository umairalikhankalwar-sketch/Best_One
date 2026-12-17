import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('sms_token'));

  useEffect(() => {
    if (!localStorage.getItem('sms_token')) return;
    authApi.me()
      .then((r) => setAdmin(r.data.admin))
      .catch(() => localStorage.removeItem('sms_token'))
      .finally(() => setLoading(false));
  }, []);

  const startSession = ({ token, admin }) => {
    localStorage.setItem('sms_token', token);
    setAdmin(admin);
  };
  const login = async (email, password) => startSession((await authApi.login({ email, password })).data);
  const registerFirst = async (name, email, password) => startSession((await authApi.register({ name, email, password })).data);
  const logout = () => {
    localStorage.removeItem('sms_token');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, setAdmin, loading, login, registerFirst, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
