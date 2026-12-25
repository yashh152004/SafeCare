import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingSpinner } from '@/components/feedback';
import { isValidUserRole, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';

export interface ProtectedRouteProps {
  children?: ReactNode;
}

/**
 * Central route guard ensuring an active, verified session exists before rendering
 * protected layouts or pages.
 *
 * - Displays a loading indicator while initial session resolution is in progress
 *   to prevent protected content from flashing.
 * - Redirects expired sessions to /session-expired.
 * - Redirects unauthenticated visitors to /login.
 * - Blocks PENDING_APPROVAL accounts (/pending-approval), REJECTED/SUSPENDED accounts,
 *   and invalid/unknown roles (/unauthorized).
 *
 * SECURITY NOTICE:
 * Frontend route guards provide UX navigation control only; all backend APIs independently
 * verify JWT, account status, and role via Spring Security.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading, sessionExpired } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <LoadingSpinner label="Verifying your session..." />
      </div>
    );
  }

  if (sessionExpired) {
    return <Navigate to={ROUTES.SESSION_EXPIRED} replace state={{ from: location.pathname }} />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />;
  }

  if (user.accountStatus === 'PENDING_APPROVAL') {
    return <Navigate to={ROUTES.PENDING_APPROVAL} replace />;
  }

  if (user.accountStatus !== 'ACTIVE' || !isValidUserRole(user.role)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
