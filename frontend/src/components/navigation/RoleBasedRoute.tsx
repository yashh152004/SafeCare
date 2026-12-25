import { Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import type { UserRole } from '@/types';

export interface RoleBasedRouteProps {
  allowedRoles: UserRole[];
}

/**
 * Central role-checking route wrapper kept separate from individual page components.
 *
 * SECURITY NOTICE:
 * Client-side role checks are NEVER a security boundary. Backend Spring Security
 * annotations and service-layer permission checks must enforce all access rules.
 *
 * TODO(Phase 1): Rely on server-verified role claims returned by the backend session API.
 */
export function RoleBasedRoute({ allowedRoles }: RoleBasedRouteProps) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return <Outlet />;
}
