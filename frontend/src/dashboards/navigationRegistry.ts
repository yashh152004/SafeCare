import type { NavigationItem, UserRole } from '@/types';
import { adminNavigation } from './admin/navigation';
import { patientNavigation } from './patient/navigation';
import { doctorNavigation } from './doctor/navigation';
import { nurseNavigation } from './nurse/navigation';
import { safetyOfficerNavigation } from './safety-officer/navigation';
import { astronautNavigation } from './astronaut/navigation';

/**
 * Central role-to-navigation registry consumed by the single reusable Sidebar
 * inside DashboardLayout. Avoid creating duplicate sidebar components per role.
 */
export const ROLE_NAVIGATION_MAP: Record<UserRole, NavigationItem[]> = {
  ADMIN: adminNavigation,
  PATIENT: patientNavigation,
  DOCTOR: doctorNavigation,
  NURSE: nurseNavigation,
  SAFETY_OFFICER: safetyOfficerNavigation,
  ASTRONAUT: astronautNavigation,
};

export function getNavigationForRole(role: UserRole): NavigationItem[] {
  return ROLE_NAVIGATION_MAP[role] ?? [];
}
