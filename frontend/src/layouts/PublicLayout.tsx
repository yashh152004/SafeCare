import { Link, Outlet } from 'react-router-dom';
import { BrandShieldIcon, Button } from '@/components/common';
import { ROLE_HOME_ROUTE, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import './layouts.css';

/**
 * Reusable layout for unauthenticated public pages (Landing page).
 */
export function PublicLayout() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="sc-public">
      <header className="sc-public__header">
        <div className="sc-container sc-public__header-inner">
          <Link to={ROUTES.HOME} className="sc-brand">
            <BrandShieldIcon size={30} />
            <span>
              SafeCare Space
              <span className="sc-brand__sub">Healthcare &amp; Radiation Safety Platform</span>
            </span>
          </Link>

          <nav className="sc-public__nav" aria-label="Public navigation">
            {isAuthenticated && user ? (
              <Link to={ROLE_HOME_ROUTE[user.role]}>
                <Button variant="primary" size="sm">
                  Open Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to={ROUTES.LOGIN}>
                  <Button variant="secondary" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to={ROUTES.REGISTER}>
                  <Button variant="primary" size="sm">
                    Register
                  </Button>
                </Link>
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
          <span>SafeCare Space — Secure Healthcare and Radiation Safety Management Platform</span>
          <span>Academic &amp; Demonstration Prototype • Phase 1 Foundation</span>
        </div>
      </footer>
    </div>
  );
}
