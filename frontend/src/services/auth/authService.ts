/**
 * Shared authentication service re-export pointing to the Phase 1A feature authService.
 * Maintains backward compatibility for shared modules importing from '@/services/auth'.
 */
export { authService } from '@/features/authentication/services/authService';
export type {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
  UpdateProfilePayload,
  ChangePasswordPayload,
} from '@/features/authentication/types/auth.types';
