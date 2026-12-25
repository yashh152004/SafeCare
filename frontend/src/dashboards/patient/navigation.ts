import { ROUTES } from '@/constants';
import type { NavigationItem } from '@/types';

export const patientNavigation: NavigationItem[] = [
  {
    id: 'patient-dashboard',
    label: 'Dashboard',
    path: ROUTES.PATIENT.DASHBOARD,
    icon: 'dashboard',
    phaseTag: 'Phase 1',
  },
  {
    id: 'patient-doctors',
    label: 'Find Doctors',
    path: ROUTES.PATIENT.DOCTORS,
    icon: 'doctors',
    phaseTag: 'Phase 3',
  },
  {
    id: 'patient-connections',
    label: 'My Connections',
    path: ROUTES.PATIENT.CONNECTIONS,
    icon: 'connections',
    phaseTag: 'Phase 3',
  },
  {
    id: 'patient-records',
    label: 'Medical Records',
    path: ROUTES.PATIENT.RECORDS,
    icon: 'records',
    phaseTag: 'Phase 4',
  },
];
