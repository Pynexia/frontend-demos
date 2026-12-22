'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '@/lib/clientApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expiresAt, setExpiresAt] = useState(null);

  const applySession = useCallback((data) => {
    setUser(data.user);
    if (Number.isFinite(data.expiresIn)) {
      setExpiresAt(Date.now() + data.expiresIn * 1000);
    }
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    setExpiresAt(null);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const response = await authApi.refresh();
      applySession(response.data);
      return response.data.user;
    } catch (error) {
      if (error.status === 401 || error.status === 403) clearSession();
      throw error;
    }
  }, [applySession, clearSession]);

  const refreshUser = useCallback(async () => {
    try {
      const response = await authApi.me();
      setUser(response.data);
      return response.data;
    } catch (error) {
      if (error.status !== 401) {
        clearSession();
        return null;
      }
    }

    try {
      const refreshedUser = await refreshSession();
      const response = await authApi.me();
      setUser(response.data);
      return response.data || refreshedUser;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession, refreshSession]);

  useEffect(() => {
    let active = true;
    refreshUser().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refreshUser]);

  const login = useCallback(
    async (credentials) => {
      const response = await authApi.login(credentials);
      applySession(response.data);
      return response.data.user;
    },
    [applySession],
  );

  const register = useCallback(
    async (payload) => {
      const response = await authApi.register(payload);
      applySession(response.data);
      return response.data.user;
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const logoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      loading,
      expiresAt,
      login,
      register,
      logout,
      logoutAll,
      refreshSession,
      refreshUser,
    }),
    [user, loading, expiresAt, login, register, logout, logoutAll, refreshSession, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
