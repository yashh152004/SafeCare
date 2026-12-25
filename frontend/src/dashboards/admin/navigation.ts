import { ROUTES } from '@/constants';
import type { NavigationItem } from '@/types';

export const adminNavigation: NavigationItem[] = [
  {
    id: 'admin-dashboard',
    label: 'Dashboard',
    path: ROUTES.ADMIN.DASHBOARD,
    icon: 'dashboard',
    phaseTag: 'Phase 1',
  },
  {
    id: 'admin-approvals',
    label: 'Pending Approvals',
    path: ROUTES.ADMIN.APPROVALS,
    icon: 'approvals',
    phaseTag: 'Phase 2',
  },
  {
    id: 'admin-approval-history',
    label: 'Approval History',
    path: ROUTES.ADMIN.APPROVAL_HISTORY,
    icon: 'history',
    phaseTag: 'Phase 2',
  },
  {
    id: 'admin-certificates',
    label: 'Certificate Check',
    path: ROUTES.ADMIN.CERTIFICATES,
    icon: 'certificate',
    phaseTag: 'Phase 6',
  },
  {
    id: 'admin-activity-history',
    label: 'Activity & Alerts',
    path: ROUTES.ADMIN.ACTIVITY_HISTORY,
    icon: 'activity',
    phaseTag: 'Phase 6',
  },
];
