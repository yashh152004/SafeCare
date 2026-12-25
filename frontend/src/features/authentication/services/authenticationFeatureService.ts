import { authService } from '@/services/auth';

/**
 * Feature-scoped wrapper over the shared authService placeholder.
 * TODO(Phase 1): Add authentication-specific API calls (e.g., certificate multipart upload
 * during doctor registration) using '@/services/api'.
 */
export const authenticationFeatureService = {
  ...authService,
};
