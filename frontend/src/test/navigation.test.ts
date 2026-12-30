import { describe, expect, it } from 'vitest';
import { getNavigationForRole, ROUTES } from '@/constants';
import type { UserRole } from '@/types';

describe('Central Role-Based Navigation Configuration', () => {
  it('returns strictly scoped navigation for each of the four valid roles', () => {
    const adminPaths = getNavigationForRole('ADMIN').map((i) => i.path);
    expect(adminPaths).toEqual([
      ROUTES.ADMIN.DASHBOARD,
      ROUTES.ADMIN.USERS,
      ROUTES.ADMIN.APPROVALS,
      ROUTES.ADMIN.ACCESS_REQUESTS,
      ROUTES.ADMIN.APPROVAL_HISTORY,
      ROUTES.ADMIN.CERTIFICATES,
      ROUTES.ADMIN.ACTIVITY_HISTORY,
      ROUTES.ADMIN.PROFILE,
    ]);

    const patientPaths = getNavigationForRole('PATIENT').map((i) => i.path);
    expect(patientPaths).toEqual([
      ROUTES.PATIENT.DASHBOARD,
      ROUTES.PATIENT.DOCTORS,
      ROUTES.PATIENT.CONNECTIONS,
      ROUTES.PATIENT.RECORDS,
      ROUTES.PATIENT.PROFILE,
    ]);
    expect(patientPaths.some((p) => p.startsWith('/admin'))).toBe(false);

    const doctorPaths = getNavigationForRole('DOCTOR').map((i) => i.path);
    expect(doctorPaths).toEqual([
      ROUTES.DOCTOR.DASHBOARD,
      ROUTES.DOCTOR.PATIENTS,
      ROUTES.DOCTOR.RECORDS,
      ROUTES.DOCTOR.EXPOSURE,
      ROUTES.DOCTOR.PROFILE,
    ]);
    expect(doctorPaths.some((p) => p.startsWith('/patient'))).toBe(false);

    const safetyOfficerPaths = getNavigationForRole('SAFETY_OFFICER').map((i) => i.path);
    expect(safetyOfficerPaths).toEqual([
      ROUTES.SAFETY_OFFICER.DASHBOARD,
      ROUTES.SAFETY_OFFICER.RADIATION,
      ROUTES.SAFETY_OFFICER.EXPOSURE_SUMMARY,
      ROUTES.SAFETY_OFFICER.PROFILE,
    ]);
    expect(safetyOfficerPaths.some((p) => p.startsWith('/admin'))).toBe(false);
  });

  it('returns an empty navigation list for unknown or invalid roles', () => {
    expect(getNavigationForRole('SUPERUSER' as UserRole)).toEqual([]);
    expect(getNavigationForRole('')).toEqual([]);
    expect(getNavigationForRole(null)).toEqual([]);
    expect(getNavigationForRole(undefined)).toEqual([]);
  });
});
