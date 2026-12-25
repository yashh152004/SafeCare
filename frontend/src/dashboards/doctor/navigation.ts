import { ROUTES } from '@/constants';
import type { NavigationItem } from '@/types';

export const doctorNavigation: NavigationItem[] = [
  {
    id: 'doctor-dashboard',
    label: 'Dashboard',
    path: ROUTES.DOCTOR.DASHBOARD,
    icon: 'dashboard',
    phaseTag: 'Phase 1',
  },
  {
    id: 'doctor-patients',
    label: 'My Patients',
    path: ROUTES.DOCTOR.PATIENTS,
    icon: 'patients',
    phaseTag: 'Phase 3',
  },
  {
    id: 'doctor-records',
    label: 'Medical Records',
    path: ROUTES.DOCTOR.RECORDS,
    icon: 'records',
    phaseTag: 'Phase 4',
  },
];
