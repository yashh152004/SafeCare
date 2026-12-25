import { ROUTES } from '@/constants';
import type { NavigationItem } from '@/types';

export const nurseNavigation: NavigationItem[] = [
  {
    id: 'nurse-dashboard',
    label: 'Dashboard',
    path: ROUTES.NURSE.DASHBOARD,
    icon: 'dashboard',
    phaseTag: 'Phase 1',
  },
  {
    id: 'nurse-assigned-patients',
    label: 'Assigned Patients',
    path: ROUTES.NURSE.ASSIGNED_PATIENTS,
    icon: 'patients',
    phaseTag: 'Phase 3',
  },
  {
    id: 'nurse-records',
    label: 'Medical Records',
    path: ROUTES.NURSE.RECORDS,
    icon: 'records',
    phaseTag: 'Phase 4',
  },
];
