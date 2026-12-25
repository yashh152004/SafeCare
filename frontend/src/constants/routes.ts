import type { UserRole } from '@/types';

/**
 * Central route path definitions for SafeCare Space.
 * Always reference these constants instead of hardcoding path strings.
 */
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  PENDING_APPROVAL: '/pending-approval',
  UNAUTHORIZED: '/unauthorized',

  ADMIN: {
    ROOT: '/admin',
    DASHBOARD: '/admin/dashboard',
    APPROVALS: '/admin/approvals',
    APPROVAL_HISTORY: '/admin/approval-history',
    CERTIFICATES: '/admin/certificates',
    ACTIVITY_HISTORY: '/admin/activity-history',
  },

  PATIENT: {
    ROOT: '/patient',
    DASHBOARD: '/patient/dashboard',
    DOCTORS: '/patient/doctors',
    CONNECTIONS: '/patient/connections',
    RECORDS: '/patient/records',
  },

  DOCTOR: {
    ROOT: '/doctor',
    DASHBOARD: '/doctor/dashboard',
    PATIENTS: '/doctor/patients',
    RECORDS: '/doctor/records',
  },

  NURSE: {
    ROOT: '/nurse',
    DASHBOARD: '/nurse/dashboard',
    ASSIGNED_PATIENTS: '/nurse/assigned-patients',
    RECORDS: '/nurse/records',
  },

  SAFETY_OFFICER: {
    ROOT: '/safety-officer',
    DASHBOARD: '/safety-officer/dashboard',
    RADIATION: '/safety-officer/radiation',
    EXPOSURE_SUMMARY: '/safety-officer/exposure-summary',
  },

  ASTRONAUT: {
    ROOT: '/astronaut',
    DASHBOARD: '/astronaut/dashboard',
    MY_RADIATION: '/astronaut/my-radiation',
  },
} as const;

export const ROLE_HOME_ROUTE: Record<UserRole, string> = {
  ADMIN: ROUTES.ADMIN.DASHBOARD,
  PATIENT: ROUTES.PATIENT.DASHBOARD,
  DOCTOR: ROUTES.DOCTOR.DASHBOARD,
  NURSE: ROUTES.NURSE.DASHBOARD,
  SAFETY_OFFICER: ROUTES.SAFETY_OFFICER.DASHBOARD,
  ASTRONAUT: ROUTES.ASTRONAUT.DASHBOARD,
};
