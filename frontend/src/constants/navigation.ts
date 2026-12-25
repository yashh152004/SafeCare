import type { NavigationItem, UserRole } from '@/types';
import { isValidUserRole } from './roles';
import { ROUTES } from './routes';

/**
 * Single central role-based navigation configuration for SafeCare Space (Phase 1B).
 *
 * Navigation items are filtered strictly by the authenticated user's role.
 * Unknown or invalid roles receive an empty navigation list.
 */
export const NAVIGATION_ITEMS: NavigationItem[] = [
  // ADMIN
  {
    id: 'admin-dashboard',
    label: 'Dashboard',
    path: ROUTES.ADMIN.DASHBOARD,
    icon: 'dashboard',
    roles: ['ADMIN'],
    phaseTag: 'Phase 1B',
  },
  {
    id: 'admin-users',
    label: 'User Management',
    path: ROUTES.ADMIN.USERS,
    icon: 'users',
    roles: ['ADMIN'],
    phaseTag: 'Phase 2',
  },
  {
    id: 'admin-approvals',
    label: 'Approvals',
    path: ROUTES.ADMIN.APPROVALS,
    icon: 'approvals',
    roles: ['ADMIN'],
    phaseTag: 'Phase 2',
  },
  {
    id: 'admin-approval-history',
    label: 'Approval History',
    path: ROUTES.ADMIN.APPROVAL_HISTORY,
    icon: 'history',
    roles: ['ADMIN'],
    phaseTag: 'Phase 2',
  },
  {
    id: 'admin-certificates',
    label: 'Certificate Review',
    path: ROUTES.ADMIN.CERTIFICATES,
    icon: 'certificate',
    roles: ['ADMIN'],
    phaseTag: 'Phase 6',
  },
  {
    id: 'admin-activity-history',
    label: 'Activity History',
    path: ROUTES.ADMIN.ACTIVITY_HISTORY,
    icon: 'activity',
    roles: ['ADMIN'],
    phaseTag: 'Phase 6',
  },
  {
    id: 'admin-profile',
    label: 'Profile',
    path: ROUTES.ADMIN.PROFILE,
    icon: 'profile',
    roles: ['ADMIN'],
  },

  // PATIENT
  {
    id: 'patient-dashboard',
    label: 'Dashboard',
    path: ROUTES.PATIENT.DASHBOARD,
    icon: 'dashboard',
    roles: ['PATIENT'],
    phaseTag: 'Phase 1B',
  },
  {
    id: 'patient-doctors',
    label: 'Find Doctors',
    path: ROUTES.PATIENT.DOCTORS,
    icon: 'doctors',
    roles: ['PATIENT'],
    phaseTag: 'Phase 3',
  },
  {
    id: 'patient-connections',
    label: 'My Connections',
    path: ROUTES.PATIENT.CONNECTIONS,
    icon: 'connections',
    roles: ['PATIENT'],
    phaseTag: 'Phase 3',
  },
  {
    id: 'patient-records',
    label: 'Medical Records',
    path: ROUTES.PATIENT.RECORDS,
    icon: 'records',
    roles: ['PATIENT'],
    phaseTag: 'Phase 4',
  },
  {
    id: 'patient-profile',
    label: 'My Profile',
    path: ROUTES.PATIENT.PROFILE,
    icon: 'profile',
    roles: ['PATIENT'],
  },

  // DOCTOR
  {
    id: 'doctor-dashboard',
    label: 'Dashboard',
    path: ROUTES.DOCTOR.DASHBOARD,
    icon: 'dashboard',
    roles: ['DOCTOR'],
    phaseTag: 'Phase 1B',
  },
  {
    id: 'doctor-patients',
    label: 'My Patients',
    path: ROUTES.DOCTOR.PATIENTS,
    icon: 'patients',
    roles: ['DOCTOR'],
    phaseTag: 'Phase 3',
  },
  {
    id: 'doctor-records',
    label: 'Medical Records',
    path: ROUTES.DOCTOR.RECORDS,
    icon: 'records',
    roles: ['DOCTOR'],
    phaseTag: 'Phase 4',
  },
  {
    id: 'doctor-profile',
    label: 'Profile',
    path: ROUTES.DOCTOR.PROFILE,
    icon: 'profile',
    roles: ['DOCTOR'],
  },

  // NURSE
  {
    id: 'nurse-dashboard',
    label: 'Dashboard',
    path: ROUTES.NURSE.DASHBOARD,
    icon: 'dashboard',
    roles: ['NURSE'],
    phaseTag: 'Phase 1B',
  },
  {
    id: 'nurse-assigned-patients',
    label: 'Assigned Patients',
    path: ROUTES.NURSE.ASSIGNED_PATIENTS,
    icon: 'patients',
    roles: ['NURSE'],
    phaseTag: 'Phase 3',
  },
  {
    id: 'nurse-records',
    label: 'Medical Records',
    path: ROUTES.NURSE.RECORDS,
    icon: 'records',
    roles: ['NURSE'],
    phaseTag: 'Phase 4',
  },
  {
    id: 'nurse-profile',
    label: 'Profile',
    path: ROUTES.NURSE.PROFILE,
    icon: 'profile',
    roles: ['NURSE'],
  },

  // SAFETY OFFICER
  {
    id: 'safety-officer-dashboard',
    label: 'Dashboard',
    path: ROUTES.SAFETY_OFFICER.DASHBOARD,
    icon: 'dashboard',
    roles: ['SAFETY_OFFICER'],
    phaseTag: 'Phase 1B',
  },
  {
    id: 'safety-officer-radiation',
    label: 'Radiation Management',
    path: ROUTES.SAFETY_OFFICER.RADIATION,
    icon: 'radiation',
    roles: ['SAFETY_OFFICER'],
    phaseTag: 'Phase 5',
  },
  {
    id: 'safety-officer-exposure-summary',
    label: 'Exposure Summary',
    path: ROUTES.SAFETY_OFFICER.EXPOSURE_SUMMARY,
    icon: 'summary',
    roles: ['SAFETY_OFFICER'],
    phaseTag: 'Phase 5',
  },
  {
    id: 'safety-officer-profile',
    label: 'Profile',
    path: ROUTES.SAFETY_OFFICER.PROFILE,
    icon: 'profile',
    roles: ['SAFETY_OFFICER'],
  },

  // ASTRONAUT
  {
    id: 'astronaut-dashboard',
    label: 'Dashboard',
    path: ROUTES.ASTRONAUT.DASHBOARD,
    icon: 'dashboard',
    roles: ['ASTRONAUT'],
    phaseTag: 'Phase 1B',
  },
  {
    id: 'astronaut-my-radiation',
    label: 'My Radiation History',
    path: ROUTES.ASTRONAUT.MY_RADIATION,
    icon: 'radiation',
    roles: ['ASTRONAUT'],
    phaseTag: 'Phase 5',
  },
  {
    id: 'astronaut-profile',
    label: 'My Profile',
    path: ROUTES.ASTRONAUT.PROFILE,
    icon: 'profile',
    roles: ['ASTRONAUT'],
  },
];

/**
 * Returns only the navigation items permitted for the supplied role.
 * Unknown or invalid roles receive an empty array.
 */
export function getNavigationForRole(role: unknown): NavigationItem[] {
  if (!isValidUserRole(role)) {
    return [];
  }
  return NAVIGATION_ITEMS.filter((item) => item.roles.includes(role));
}

export const ROLE_NAVIGATION_MAP: Record<UserRole, NavigationItem[]> = {
  ADMIN: getNavigationForRole('ADMIN'),
  PATIENT: getNavigationForRole('PATIENT'),
  DOCTOR: getNavigationForRole('DOCTOR'),
  NURSE: getNavigationForRole('NURSE'),
  SAFETY_OFFICER: getNavigationForRole('SAFETY_OFFICER'),
  ASTRONAUT: getNavigationForRole('ASTRONAUT'),
};
