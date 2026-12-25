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
 * Shared authenticated dashboard layout shell.
 * Full role-based dashboard functionality and access matrix are completed in Phase 1B.
 */
export function DashboardLayout() {
  const { user } = useAuth();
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

        <main className="sc-dashboard__content">
          <DashboardBreadcrumbsBar items={breadcrumbs} />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
