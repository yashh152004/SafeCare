import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingSpinner } from '@/components/feedback';
import { isValidUserRole, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import type { UserRole } from '@/types';

export interface RoleBasedRouteProps {
  allowedRoles: UserRole[];
  children?: ReactNode;
}

/**
 * Central role-checking route guard supporting both wrapper children and React Router <Outlet />.
 *
 * SECURITY NOTICE:
 * Frontend role checks do not replace backend authorization. Every protected endpoint
 * enforces role restrictions via Spring Security URL matchers and @PreAuthorize rules.
 */
export function RoleBasedRoute({ allowedRoles, children }: RoleBasedRouteProps) {
  const { user, isLoading, sessionExpired } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <LoadingSpinner label="Checking permissions..." />
      </div>
    );
  }

  if (sessionExpired) {
    return <Navigate to={ROUTES.SESSION_EXPIRED} replace state={{ from: location.pathname }} />;
  }

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />;
  }

  if (user.accountStatus === 'PENDING_APPROVAL') {
    return <Navigate to={ROUTES.PENDING_APPROVAL} replace />;
  }

  if (user.accountStatus !== 'ACTIVE' || !isValidUserRole(user.role)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
