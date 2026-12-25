import { Link, Outlet } from 'react-router-dom';
import { BrandShieldIcon, Button } from '@/components/common';
import { ROUTES } from '@/constants';
import './layouts.css';

/**
 * Reusable authentication layout for Login and Registration placeholder screens.
 */
export function AuthLayout() {
  return (
    <div className="sc-auth">
      <header className="sc-auth__header">
        <Link to={ROUTES.HOME} className="sc-brand">
          <BrandShieldIcon size={28} />
          <span>SafeCare Space</span>
        </Link>
        <Link to={ROUTES.HOME}>
          <Button variant="ghost" size="sm">
            Back to Overview
          </Button>
        </Link>
      </header>

      <main className="sc-auth__main">
        <div className="sc-auth__container">
          <Outlet />
        </div>
      </main>

      <footer className="sc-auth__footer">
        All new SafeCare Space accounts require three independent administrator approvals prior to
        activation.
      </footer>
    </div>
  );
}
