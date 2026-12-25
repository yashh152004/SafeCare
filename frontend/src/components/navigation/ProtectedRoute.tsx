import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import { LoadingSpinner } from '@/components/feedback';

/**
 * Route guard placeholder ensuring an active session exists before rendering
 * authenticated application layouts and pages.
 *
 * SECURITY NOTICE:
 * Frontend route guards improve navigation UX only. Every protected API request
 * MUST be authenticated and authorised on the Spring Boot backend (Phase 1+).
 *
 * TODO(Phase 1): Verify real JWT session state and accountStatus === 'ACTIVE'
 * via AuthContext once backend authentication is connected.
 */
export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner label="Checking session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
