import type { UserRole } from '@/types';

/**
 * Feature-local form state types for Phase 1 Authentication.
 * Shared User and UserRole definitions remain in '@/types'.
 */
export interface LoginFormValues {
  email: string;
  password: string;
}

export interface RegisterFormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  licenceNumber: string;
}
