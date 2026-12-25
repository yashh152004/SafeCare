import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { BrandShieldIcon } from '@/components/common';
import { isValidUserRole, ROLE_HOME_ROUTE, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import './layouts.css';

/**
 * Clean warm-parchment layout for Registration, Login, and Pending Approval screens.
 * Redirects already-authenticated active users straight to their dashboard.
 */
export function AuthLayout() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { pathname } = useLocation();

  const isAuthEntryPath =
    pathname === ROUTES.HOME || pathname === ROUTES.LOGIN || pathname === ROUTES.REGISTER;

  if (
    !isLoading &&
    isAuthenticated &&
    user &&
    user.accountStatus === 'ACTIVE' &&
    isValidUserRole(user.role) &&
    isAuthEntryPath
  ) {
    return <Navigate to={ROLE_HOME_ROUTE[user.role]} replace />;
  }

  const isLoginPage = pathname === ROUTES.LOGIN;

  return (
    <div className="sc-auth">
      <header className="sc-auth__header">
        <Link to={ROUTES.HOME} className="sc-brand">
          <BrandShieldIcon size={24} />
          <span>SafeCare Space</span>
        </Link>

        {isLoginPage ? (
          <Link to={ROUTES.REGISTER} className="sc-auth__switch-link">
            Don&apos;t have an account? Create one
          </Link>
        ) : (
          <Link to={ROUTES.LOGIN} className="sc-auth__switch-link">
            Already have an account? Log in
          </Link>
        )}
      </header>

      <main className="sc-auth__main">
        <div className="sc-auth__container">
          <Outlet />
        </div>
      </main>

      <footer className="sc-auth__footer">
        SafeCare Space — Secure Healthcare &amp; Radiation Safety Management
      </footer>
    </div>
  );
}
