import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<User>;
  register: (payload: Record<string, string>) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isStaff: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('ebd_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    const token = localStorage.getItem('ebd_access_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me/');
      const userData = res.data;
      setUser(userData);
      localStorage.setItem('ebd_user', JSON.stringify(userData));
    } catch {
      localStorage.removeItem('ebd_access_token');
      localStorage.removeItem('ebd_refresh_token');
      localStorage.removeItem('ebd_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (username: string, password: string): Promise<User> => {
    const res = await api.post('/auth/login/', { username, password });
    localStorage.setItem('ebd_access_token', res.data.access);
    localStorage.setItem('ebd_refresh_token', res.data.refresh);
    localStorage.setItem('ebd_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (payload: Record<string, string>): Promise<User> => {
    const res = await api.post('/auth/register/', payload);
    localStorage.setItem('ebd_access_token', res.data.access);
    localStorage.setItem('ebd_refresh_token', res.data.refresh);
    localStorage.setItem('ebd_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('ebd_access_token');
    localStorage.removeItem('ebd_refresh_token');
    localStorage.removeItem('ebd_user');
    setUser(null);
  };

  const isStaff = Boolean(user && ['SUPER_ADMIN', 'OPERATIONS_ADMIN', 'STATION_OPERATOR'].includes(user.role));
  const isAdmin = Boolean(user && ['SUPER_ADMIN', 'OPERATIONS_ADMIN'].includes(user.role));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, isStaff, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
