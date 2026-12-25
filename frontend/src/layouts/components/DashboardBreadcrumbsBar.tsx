import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Breadcrumbs } from '@/components/navigation';
import { ROLE_HOME_ROUTE, ROLE_METADATA } from '@/constants';
import type { BreadcrumbItem, NavigationItem, UserRole } from '@/types';

export function useDashboardRouteMeta(role: UserRole, navItems: NavigationItem[]) {
  const { pathname } = useLocation();

  return useMemo(() => {
    const roleMeta = ROLE_METADATA[role];
    const matchedNav = navItems.find((item) => item.path === pathname);
    const pageTitle = matchedNav ? matchedNav.label : `${roleMeta.label} Workspace`;

    const breadcrumbs: BreadcrumbItem[] = [
      { label: roleMeta.label, path: ROLE_HOME_ROUTE[role] },
    ];

    if (matchedNav && matchedNav.path !== ROLE_HOME_ROUTE[role]) {
      breadcrumbs.push({ label: matchedNav.label });
    } else {
      breadcrumbs.push({ label: 'Dashboard' });
    }

    return { pageTitle, breadcrumbs };
  }, [role, navItems, pathname]);
}

export function DashboardBreadcrumbsBar({ items }: { items: BreadcrumbItem[] }) {
  return <Breadcrumbs items={items} />;
}
