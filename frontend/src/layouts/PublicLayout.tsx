import { Link, Outlet } from 'react-router-dom';
import { BrandShieldIcon } from '@/components/common';
import { isValidUserRole, ROLE_HOME_ROUTE, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import './layouts.css';

/**
 * Shared layout for system pages (Unauthorized, Session Expired, Not Found).
 */
export function PublicLayout() {
  const { isAuthenticated, user } = useAuth();
  const hasActiveDashboard =
    isAuthenticated &&
    user &&
    user.accountStatus === 'ACTIVE' &&
    isValidUserRole(user.role);

  return (
    <div className="sc-public">
      <header className="sc-public__header">
        <div className="sc-container sc-public__header-inner">
          <Link to={ROUTES.HOME} className="sc-brand">
            <BrandShieldIcon size={30} />
            <span>
              SafeCare Space
              <span className="sc-brand__sub">Healthcare &amp; Radiation Safety Portal</span>
            </span>
          </Link>

          <nav className="sc-public__nav" aria-label="Primary navigation">
            {hasActiveDashboard ? (
              <Link to={ROLE_HOME_ROUTE[user.role]} className="sc-btn sc-btn--primary sc-btn--sm">Open Dashboard</Link>
            ) : (
              <>
                <Link to={ROUTES.LOGIN} className="sc-btn sc-btn--secondary sc-btn--sm">Sign In</Link>
                <Link to={ROUTES.REGISTER} className="sc-btn sc-btn--primary sc-btn--sm">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="sc-public__main">
        <div className="sc-container">
          <Outlet />
        </div>
      </main>

      <footer className="sc-public__footer">
        <div className="sc-container sc-row-between">
          <span>SafeCare Space — Secure Healthcare and Radiation Safety Management</span>
          <span>Confidential Clinical &amp; Safety Portal</span>
        </div>
      </footer>
    </div>
  );
}
