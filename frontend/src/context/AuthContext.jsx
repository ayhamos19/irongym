import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isVisitor, setIsVisitor] = useState(() => sessionStorage.getItem('irongym_visitor') === '1');
  const [flash, setFlash] = useState(null); // { type: 'success'|'error', message }

  const showFlash = useCallback((message, type = 'success') => {
    setFlash({ message, type, key: Date.now() });
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshMe(); }, [refreshMe]);

  const enterAsVisitor = useCallback(() => {
    sessionStorage.setItem('irongym_visitor', '1');
    setIsVisitor(true);
  }, []);

  const exitVisitor = useCallback(() => {
    sessionStorage.removeItem('irongym_visitor');
    setIsVisitor(false);
  }, []);

  const login = async (email, password) => {
    sessionStorage.removeItem('irongym_visitor');
    setIsVisitor(false);
    const { data } = await api.post('/auth/login', { email, password });
    if (data.token) localStorage.setItem('irongym_token', data.token);
    setUser(data.user);
    showFlash(data.message, 'success');
    return data.user;
  };

  const signup = async (payload) => {
    sessionStorage.removeItem('irongym_visitor');
    setIsVisitor(false);
    const { data } = await api.post('/auth/signup', payload);
    if (data.token) localStorage.setItem('irongym_token', data.token);
    setUser(data.user);
    showFlash(data.message, 'success');
    return data.user;
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    localStorage.removeItem('irongym_token');
    setUser(null);
  };

  const isAdmin = !!user && ['admin', 'subadmin'].includes(user.role);
  const isOwnerAdmin = !!user && user.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, signup, logout, isAdmin, isOwnerAdmin, isVisitor, enterAsVisitor, exitVisitor, flash, showFlash }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
