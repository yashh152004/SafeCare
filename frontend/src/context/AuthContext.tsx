import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { authService } from '@/features/authentication/services/authService';
import type { LoginPayload } from '@/features/authentication/types/auth.types';
import { registerSessionExpiredHandler } from '@/services/api';
import type { User } from '@/types';

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionExpired: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<User | null>;
  clearSessionExpired: () => void;
  markSessionExpired: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Deduplicates concurrent /api/auth/me bootstrap requests (including React StrictMode
 * double-mount in development) while ensuring every mounted provider resolves isLoading.
 */
let inFlightBootstrapPromise: Promise<User | null> | null = null;

function fetchInitialSessionOnce(): Promise<User | null> {
  if (!inFlightBootstrapPromise) {
    inFlightBootstrapPromise = authService
      .getCurrentUser()
      .catch(() => null)
      .finally(() => {
        inFlightBootstrapPromise = null;
      });
  }
  return inFlightBootstrapPromise;
}

/**
 * Central authentication & session provider (Phase 1A + Phase 1B).
 *
 * - Resolves the authenticated session on boot via GET /api/auth/me (HttpOnly cookie).
 * - Deduplicates concurrent bootstrap requests cleanly under React StrictMode.
 * - Listens for 401 responses on protected requests to transition cleanly to /session-expired.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sessionExpired, setSessionExpired] = useState<boolean>(false);

  const userRef = useRef<User | null>(null);
  userRef.current = user;

  const markSessionExpired = useCallback(() => {
    if (userRef.current) {
      setUser(null);
      setSessionExpired(true);
    }
  }, []);

  const clearSessionExpired = useCallback(() => {
    setSessionExpired(false);
  }, []);

  useEffect(() => {
    registerSessionExpiredHandler(markSessionExpired);
    return () => {
      registerSessionExpiredHandler(null);
    };
  }, [markSessionExpired]);

  const refreshSession = useCallback(async (): Promise<User | null> => {
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      setSessionExpired(false);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetchInitialSessionOnce().then((currentUser) => {
      if (!active) {
        return;
      }
      setUser((prev) => prev ?? currentUser);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<User> => {
    const response = await authService.login(payload);
    setSessionExpired(false);
    setUser(response.user);
    setIsLoading(false);
    return response.user;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setSessionExpired(false);
      setIsLoading(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      sessionExpired,
      login,
      logout,
      refreshSession,
      clearSessionExpired,
      markSessionExpired,
    }),
    [
      user,
      isLoading,
      sessionExpired,
      login,
      logout,
      refreshSession,
      clearSessionExpired,
      markSessionExpired,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
