import { describe, expect, it } from 'vitest';
import { getNavigationForRole, ROUTES } from '@/constants';
import type { UserRole } from '@/types';

describe('Central Role-Based Navigation Configuration', () => {
  it('returns strictly scoped navigation for each of the six valid roles', () => {
    const adminPaths = getNavigationForRole('ADMIN').map((i) => i.path);
    expect(adminPaths).toEqual([
      ROUTES.ADMIN.DASHBOARD,
      ROUTES.ADMIN.USERS,
      ROUTES.ADMIN.APPROVALS,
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
      ROUTES.DOCTOR.PROFILE,
    ]);
    expect(doctorPaths.some((p) => p.startsWith('/nurse'))).toBe(false);

    const nursePaths = getNavigationForRole('NURSE').map((i) => i.path);
    expect(nursePaths).toEqual([
      ROUTES.NURSE.DASHBOARD,
      ROUTES.NURSE.ASSIGNED_PATIENTS,
      ROUTES.NURSE.RECORDS,
      ROUTES.NURSE.PROFILE,
    ]);
    expect(nursePaths.some((p) => p.startsWith('/doctor'))).toBe(false);

    const safetyOfficerPaths = getNavigationForRole('SAFETY_OFFICER').map((i) => i.path);
    expect(safetyOfficerPaths).toEqual([
      ROUTES.SAFETY_OFFICER.DASHBOARD,
      ROUTES.SAFETY_OFFICER.RADIATION,
      ROUTES.SAFETY_OFFICER.EXPOSURE_SUMMARY,
      ROUTES.SAFETY_OFFICER.PROFILE,
    ]);
    expect(safetyOfficerPaths.some((p) => p.startsWith('/astronaut'))).toBe(false);

    const astronautPaths = getNavigationForRole('ASTRONAUT').map((i) => i.path);
    expect(astronautPaths).toEqual([
      ROUTES.ASTRONAUT.DASHBOARD,
      ROUTES.ASTRONAUT.MY_RADIATION,
      ROUTES.ASTRONAUT.PROFILE,
    ]);
    expect(astronautPaths.some((p) => p.startsWith('/safety-officer'))).toBe(false);
  });

  it('returns an empty navigation list for unknown or invalid roles', () => {
    expect(getNavigationForRole('SUPERUSER' as UserRole)).toEqual([]);
    expect(getNavigationForRole('')).toEqual([]);
    expect(getNavigationForRole(null)).toEqual([]);
    expect(getNavigationForRole(undefined)).toEqual([]);
  });
});
