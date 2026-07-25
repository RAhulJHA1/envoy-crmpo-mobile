import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, displayName } from '@/lib/api';
import { sessionStorage } from '@/lib/storage';
import type { UserDto } from '@/lib/types';

type AuthState = {
  user: UserDto | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  displayName: string;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearLocal = useCallback(async () => {
    await sessionStorage.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    api.setUnauthorizedHandler(() => {
      void clearLocal();
    });
    return () => api.setUnauthorizedHandler(null);
  }, [clearLocal]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const token = await sessionStorage.getAccessToken();
        const stored = await sessionStorage.getUser();
        if (!token || !stored) {
          if (mounted) setUser(null);
          return;
        }
        if (mounted) setUser(stored);
        try {
          const fresh = await api.getProfile();
          if (mounted) setUser(fresh);
          const accessToken = await sessionStorage.getAccessToken();
          const refreshToken = await sessionStorage.getRefreshToken();
          if (accessToken && refreshToken) {
            await sessionStorage.saveSession({
              accessToken,
              refreshToken,
              expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
              user: fresh,
            });
          }
        } catch {
          // keep cached user; next API call will refresh or logout
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await api.login(email.trim(), password);
    await sessionStorage.saveSession({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresAt: result.expiresAt,
      user: result.user,
    });
    setUser(result.user);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api.revoke();
    } finally {
      await clearLocal();
    }
  }, [clearLocal]);

  const refreshProfile = useCallback(async () => {
    const fresh = await api.getProfile();
    setUser(fresh);
    const accessToken = await sessionStorage.getAccessToken();
    const refreshToken = await sessionStorage.getRefreshToken();
    if (accessToken && refreshToken) {
      await sessionStorage.saveSession({
        accessToken,
        refreshToken,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        user: fresh,
      });
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      displayName: displayName(user),
      signIn,
      signOut,
      refreshProfile,
    }),
    [user, isLoading, signIn, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
