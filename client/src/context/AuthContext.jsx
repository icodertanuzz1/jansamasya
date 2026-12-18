import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('jansamasya_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('jansamasya_token')));
  const [lang, setLang] = useState(() => localStorage.getItem('jansamasya_lang') || 'en');

  const fetchMe = useCallback(async () => {
    if (!localStorage.getItem('jansamasya_token')) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      if (data.user?.preferredLanguage) {
        setLang(data.user.preferredLanguage);
        localStorage.setItem('jansamasya_lang', data.user.preferredLanguage);
      }
    } catch {
      localStorage.removeItem('jansamasya_token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('jansamasya_token', data.token);
    setToken(data.token);
    setUser(data.user);
    if (data.user?.preferredLanguage) {
      setLang(data.user.preferredLanguage);
      localStorage.setItem('jansamasya_lang', data.user.preferredLanguage);
    }
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('jansamasya_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('jansamasya_token');
    setToken(null);
    setUser(null);
  };

  const toggleLanguage = async (nextLang) => {
    const target = nextLang || (lang === 'en' ? 'hi' : 'en');
    setLang(target);
    localStorage.setItem('jansamasya_lang', target);
    if (user) {
      try {
        await api.patch('/auth/profile', { preferredLanguage: target });
      } catch {
        // non-blocking preference sync
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, lang, toggleLanguage, login, register, logout, refreshUser: fetchMe }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
