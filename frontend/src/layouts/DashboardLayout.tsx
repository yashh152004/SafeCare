import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { getNavigationForRole } from '@/dashboards';
import { useAuth } from '@/hooks';
import {
  DashboardBreadcrumbsBar,
  Sidebar,
  TopBar,
  useDashboardRouteMeta,
} from './components';
import './layouts.css';

/**
 * Shared authenticated dashboard layout used across all six user roles.
 * Sidebar items are dynamically loaded from the central role navigation registry.
 */
export function DashboardLayout() {
  const { user, isDevPreviewSession } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeRole = user?.role ?? 'PATIENT';
  const navItems = getNavigationForRole(activeRole);
  const { pageTitle, breadcrumbs } = useDashboardRouteMeta(activeRole, navItems);

  if (!user) {
    return null;
  }

  return (
    <div className="sc-dashboard">
      <Sidebar
        role={user.role}
        items={navItems}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="sc-dashboard__shell">
        <TopBar pageTitle={pageTitle} onOpenSidebar={() => setSidebarOpen(true)} />

        {isDevPreviewSession && (
          <div className="sc-dashboard__dev-banner" role="note">
            <span>
              <strong>Phase 1 Development Preview Mode:</strong> Viewing role layout without
              backend authentication. Real JWT auth &amp; backend permission enforcement will be
              connected in Phase 1.
            </span>
          </div>
        )}

        <main className="sc-dashboard__content">
          <DashboardBreadcrumbsBar items={breadcrumbs} />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
