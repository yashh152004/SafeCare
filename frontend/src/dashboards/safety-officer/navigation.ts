import { ROUTES } from '@/constants';
import type { NavigationItem } from '@/types';

export const safetyOfficerNavigation: NavigationItem[] = [
  {
    id: 'safety-officer-dashboard',
    label: 'Dashboard',
    path: ROUTES.SAFETY_OFFICER.DASHBOARD,
    icon: 'dashboard',
    phaseTag: 'Phase 1',
  },
  {
    id: 'safety-officer-radiation',
    label: 'Radiation Management',
    path: ROUTES.SAFETY_OFFICER.RADIATION,
    icon: 'radiation',
    phaseTag: 'Phase 5',
  },
  {
    id: 'safety-officer-exposure-summary',
    label: 'Exposure Summary',
    path: ROUTES.SAFETY_OFFICER.EXPOSURE_SUMMARY,
    icon: 'summary',
    phaseTag: 'Phase 5',
  },
];
