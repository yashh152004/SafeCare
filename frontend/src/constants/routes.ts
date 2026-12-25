import type { UserRole } from '@/types';

/**
 * Central route path definitions for SafeCare Space (Phase 1A + Phase 1B).
 * Always reference these constants instead of hardcoding path strings.
 */
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  PENDING_APPROVAL: '/pending-approval',
  UNAUTHORIZED: '/unauthorized',
  SESSION_EXPIRED: '/session-expired',

  ADMIN: {
    ROOT: '/admin',
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    APPROVALS: '/admin/approvals',
    APPROVAL_HISTORY: '/admin/approval-history',
    CERTIFICATES: '/admin/certificates',
    ACTIVITY_HISTORY: '/admin/activity-history',
    PROFILE: '/admin/profile',
  },

  PATIENT: {
    ROOT: '/patient',
    DASHBOARD: '/patient/dashboard',
    DOCTORS: '/patient/doctors',
    CONNECTIONS: '/patient/connections',
    RECORDS: '/patient/records',
    PROFILE: '/patient/profile',
  },

  DOCTOR: {
    ROOT: '/doctor',
    DASHBOARD: '/doctor/dashboard',
    PATIENTS: '/doctor/patients',
    RECORDS: '/doctor/records',
    PROFILE: '/doctor/profile',
  },

  NURSE: {
    ROOT: '/nurse',
    DASHBOARD: '/nurse/dashboard',
    ASSIGNED_PATIENTS: '/nurse/assigned-patients',
    RECORDS: '/nurse/records',
    PROFILE: '/nurse/profile',
  },

  SAFETY_OFFICER: {
    ROOT: '/safety-officer',
    DASHBOARD: '/safety-officer/dashboard',
    RADIATION: '/safety-officer/radiation',
    EXPOSURE_SUMMARY: '/safety-officer/exposure-summary',
    PROFILE: '/safety-officer/profile',
  },

  ASTRONAUT: {
    ROOT: '/astronaut',
    DASHBOARD: '/astronaut/dashboard',
    MY_RADIATION: '/astronaut/my-radiation',
    PROFILE: '/astronaut/profile',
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

export const ROLE_PROFILE_ROUTE: Record<UserRole, string> = {
  ADMIN: ROUTES.ADMIN.PROFILE,
  PATIENT: ROUTES.PATIENT.PROFILE,
  DOCTOR: ROUTES.DOCTOR.PROFILE,
  NURSE: ROUTES.NURSE.PROFILE,
  SAFETY_OFFICER: ROUTES.SAFETY_OFFICER.PROFILE,
  ASTRONAUT: ROUTES.ASTRONAUT.PROFILE,
};
