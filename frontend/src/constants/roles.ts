import type { UserRole } from '@/types';

export interface RoleMetadata {
  role: UserRole;
  label: string;
  shortLabel: string;
  description: string;
}

export const ROLE_METADATA: Record<UserRole, RoleMetadata> = {
  ADMIN: {
    role: 'ADMIN',
    label: 'Administrator',
    shortLabel: 'Admin',
    description:
      'Reviews registration and restricted-access requests under three-admin governance, assists with certificate consistency checks, and reviews activity history.',
  },
  PATIENT: {
    role: 'PATIENT',
    label: 'Patient',
    shortLabel: 'Patient',
    description:
      'Searches for approved doctors, manages patient–doctor connection requests, and views personal medical records.',
  },
  DOCTOR: {
    role: 'DOCTOR',
    label: 'Doctor',
    shortLabel: 'Doctor',
    description:
      'Reviews patient connection requests, sets appointments, and creates or reviews authorised patient medical records.',
  },
  SAFETY_OFFICER: {
    role: 'SAFETY_OFFICER',
    label: 'Safety Officer',
    shortLabel: 'Safety Officer',
    description:
      'Records radiation exposure readings and monitors cumulative exposure status across hospital staff.',
  },
};

export const ALL_USER_ROLES: UserRole[] = [
  'ADMIN',
  'PATIENT',
  'DOCTOR',
  'SAFETY_OFFICER',
];

const VALID_ROLE_SET = new Set<string>(ALL_USER_ROLES);

export function isValidUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && VALID_ROLE_SET.has(value);
}

/**
 * Demonstration radiation safety thresholds defined in the project specification.
 * NOTE: These are demonstration reference constants only, not real-world clinical limits.
 * Actual threshold evaluation is always calculated dynamically by the backend in Phase 5.
 */
export const RADIATION_DEMO_THRESHOLDS = {
  HOSPITAL_STAFF: {
    periodLabel: 'Last 12 months',
    amberMsv: 20,
    redMsv: 30,
    redMessage: 'Not cleared for radiation duty',
  },
} as const;
