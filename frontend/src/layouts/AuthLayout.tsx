import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { BrandShieldIcon, Button } from '@/components/common';
import { isValidUserRole, ROLE_HOME_ROUTE, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import { classNames } from '@/utils';
import './layouts.css';

/**
 * Shared layout for Registration, Sign In, and Pending Approval screens.
 * Redirects already-authenticated active users straight to their dashboard
 * when visiting '/', '/register', or '/login'.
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
  const isRegisterPage = pathname === ROUTES.HOME || pathname === ROUTES.REGISTER;

  return (
    <div className="sc-auth">
      <header className="sc-auth__header">
        <Link to={ROUTES.HOME} className="sc-brand">
          <BrandShieldIcon size={28} />
          <span>
            SafeCare Space
            <span className="sc-brand__sub">Healthcare &amp; Radiation Safety Portal</span>
          </span>
        </Link>

        <div className="sc-row">
          {isLoginPage ? (
            <Link to={ROUTES.REGISTER}>
              <Button variant="primary" size="sm">
                Register
              </Button>
            </Link>
          ) : (
            <Link to={ROUTES.LOGIN}>
              <Button variant="secondary" size="sm">
                Sign In
              </Button>
            </Link>
          )}
        </div>
      </header>

      <main className="sc-auth__main">
        <div className="sc-auth__container">
          {(isRegisterPage || isLoginPage) && (
            <nav className="sc-auth-tabs" aria-label="Account access">
              <Link
                to={ROUTES.REGISTER}
                className={classNames(
                  'sc-auth-tabs__link',
                  isRegisterPage && 'sc-auth-tabs__link--active'
                )}
              >
                Register
              </Link>
              <Link
                to={ROUTES.LOGIN}
                className={classNames(
                  'sc-auth-tabs__link',
                  isLoginPage && 'sc-auth-tabs__link--active'
                )}
              >
                Sign In
              </Link>
            </nav>
          )}
          <Outlet />
        </div>
      </main>

      <footer className="sc-auth__footer">
        SafeCare Space — Secure Healthcare and Radiation Safety Management
      </footer>
    </div>
  );
}
