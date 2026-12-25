import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';
import { ROLE_METADATA } from '@/constants';
import { authService } from '@/services/auth';
import type { User, UserRole } from '@/types';
import { isDevRolePreviewEnabled } from '@/utils';

const DEV_PREVIEW_STORAGE_KEY = 'safecare_dev_preview_role';

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /**
   * True when the current session is a Phase 1 development layout preview
   * rather than a real backend-authenticated session.
   */
  isDevPreviewSession: boolean;
  /**
   * Placeholder logout handler.
   * TODO(Phase 1): Clear JWT token and call authService.logout() against backend.
   */
  logout: () => Promise<void>;
  /**
   * Development-only helper to preview role layouts before Phase 1 auth is wired.
   * TODO(Phase 1): Remove once real JWT login is implemented.
   */
  enterDevPreviewRole: (role: UserRole) => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function buildDevPreviewUser(role: UserRole): User {
  const meta = ROLE_METADATA[role];
  return {
    id: `dev-preview-${role.toLowerCase()}`,
    fullName: `${meta.label} (Dev Preview)`,
    email: 'preview-placeholder@safecare.local',
    role,
    accountStatus: 'ACTIVE',
    adminSlot: role === 'ADMIN' ? 1 : undefined,
  };
}

function readStoredPreviewRole(): UserRole | null {
  if (!isDevRolePreviewEnabled() || typeof window === 'undefined') {
    return null;
  }
  const stored = window.sessionStorage.getItem(DEV_PREVIEW_STORAGE_KEY);
  if (stored && stored in ROLE_METADATA) {
    return stored as UserRole;
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const previewRole = readStoredPreviewRole();
    return previewRole ? buildDevPreviewUser(previewRole) : null;
  });
  const [isLoading] = useState(false);

  // TODO(Phase 1): Add useEffect on mount to check stored JWT and call authService.fetchCurrentUser().

  const enterDevPreviewRole = useCallback((role: UserRole) => {
    if (!isDevRolePreviewEnabled()) {
      return;
    }
    window.sessionStorage.setItem(DEV_PREVIEW_STORAGE_KEY, role);
    setUser(buildDevPreviewUser(role));
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(DEV_PREVIEW_STORAGE_KEY);
    }
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      isDevPreviewSession: Boolean(user && user.id.startsWith('dev-preview-')),
      logout,
      enterDevPreviewRole,
    }),
    [user, isLoading, logout, enterDevPreviewRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
