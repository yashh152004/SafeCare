import type { User, UserRole } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  licenceNumber?: string;
}

/**
 * Shared Authentication Service Placeholder (Phase 1 Integration Point).
 *
 * IMPORTANT:
 * - No real authentication or fake successful responses are implemented in Phase 1 setup.
 * - Phase 1 authentication implementation must connect these methods to the Spring Boot
 *   `/auth/*` endpoints using `apiClient`.
 */
export const authService = {
  async login(_payload: LoginPayload): Promise<{ user: User; token: string }> {
    // TODO(Phase 1): POST /auth/login via apiClient and return authenticated user + JWT token.
    throw new Error('Authentication API is not connected in Phase 1 foundation.');
  },

  async register(_payload: RegisterPayload): Promise<{ message: string }> {
    // TODO(Phase 1): POST /auth/register via apiClient (with certificate upload for DOCTOR role).
    throw new Error('Registration API is not connected in Phase 1 foundation.');
  },

  async fetchCurrentUser(): Promise<User> {
    // TODO(Phase 1): GET /auth/me via apiClient to restore the verified backend session.
    throw new Error('Session verification API is not connected in Phase 1 foundation.');
  },

  async logout(): Promise<void> {
    // TODO(Phase 1): Clear stored JWT token and notify backend logout endpoint if configured.
    return Promise.resolve();
  },
};
