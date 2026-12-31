import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { getNavigationForRole } from '@/constants';
import { useAuth } from '@/hooks';
import { classNames } from '@/utils';
import {
  DashboardBreadcrumbsBar,
  Sidebar,
  TopBar,
  useDashboardRouteMeta,
} from './components';
import { ScrollMemory } from './components/ScrollMemory';
import './layouts.css';

/**
 * Single reusable authenticated dashboard layout for all four user roles (Phase 1B).
 * Sidebar navigation is generated strictly from the authenticated user's role.
 */
export function DashboardLayout() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const navItems = user ? getNavigationForRole(user.role) : [];
  const { pageTitle, breadcrumbs } = useDashboardRouteMeta(user?.role ?? 'PATIENT', navItems);

  if (!user) {
    return null;
  }

  return (
    <div className="sc-dashboard">
      <ScrollMemory />
      <Sidebar
        role={user.role}
        items={navItems}
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div
        className={classNames(
          'sc-dashboard__shell',
          sidebarCollapsed && 'sc-dashboard__shell--collapsed'
        )}
      >
        <TopBar pageTitle={pageTitle} onOpenSidebar={() => setSidebarOpen(true)} />

        <main className="sc-dashboard__content">
          <DashboardBreadcrumbsBar items={breadcrumbs} />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
