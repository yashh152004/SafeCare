import type { ReactElement } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { ProtectedRoute, RoleBasedRoute } from '@/components/navigation';
import { ROUTES } from '@/constants';
import {
  AdminDashboardPage,
  AdminUsersPlaceholderPage,
  AstronautDashboardPage,
  DoctorDashboardPage,
  NurseDashboardPage,
  PatientDashboardPage,
  SafetyOfficerDashboardPage,
} from '@/dashboards';
import { ActivityHistoryPage } from '@/features/activity-history';
import { ApprovalHistoryPage, PendingRequestsPage } from '@/features/approvals';
import { LoginPage, PendingApprovalPage, RegistrationPage } from '@/features/authentication';
import { CertificateReviewPage } from '@/features/certificate-verification';
import {
  DoctorRecordsPage,
  NurseRecordsPage,
  PatientRecordsPage,
} from '@/features/medical-records';
import {
  AssignedPatientsPage,
  ConnectionRequestsPage,
  DoctorSearchPage,
  PatientManagementPage,
} from '@/features/patient-doctor-connections';
import {
  ExposureSummaryPage,
  PersonalRadiationHistoryPage,
  SafetyOfficerRadiationPage,
} from '@/features/radiation-safety';
import { AuthLayout, DashboardLayout, PublicLayout } from '@/layouts';
import type { UserRole } from '@/types';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { SessionExpiredPage } from './pages/SessionExpiredPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';

interface RoleRouteGroup {
  role: UserRole;
  routes: Array<{
    path: string;
    element: ReactElement;
  }>;
}

/**
 * Central role-based route configuration (Phase 1B).
 * Coordinate with the team lead before modifying central routes (see docs/PHASE_OWNERSHIP.md).
 */
export const ROLE_ROUTE_GROUPS: RoleRouteGroup[] = [
  {
    role: 'ADMIN',
    routes: [
      { path: ROUTES.ADMIN.DASHBOARD, element: <AdminDashboardPage /> },
      { path: ROUTES.ADMIN.USERS, element: <AdminUsersPlaceholderPage /> },
      { path: ROUTES.ADMIN.APPROVALS, element: <PendingRequestsPage /> },
      { path: ROUTES.ADMIN.APPROVAL_HISTORY, element: <ApprovalHistoryPage /> },
      { path: ROUTES.ADMIN.CERTIFICATES, element: <CertificateReviewPage /> },
      { path: ROUTES.ADMIN.ACTIVITY_HISTORY, element: <ActivityHistoryPage /> },
      { path: ROUTES.ADMIN.PROFILE, element: <ProfilePage /> },
    ],
  },
  {
    role: 'PATIENT',
    routes: [
      { path: ROUTES.PATIENT.DASHBOARD, element: <PatientDashboardPage /> },
      { path: ROUTES.PATIENT.DOCTORS, element: <DoctorSearchPage /> },
      { path: ROUTES.PATIENT.CONNECTIONS, element: <ConnectionRequestsPage /> },
      { path: ROUTES.PATIENT.RECORDS, element: <PatientRecordsPage /> },
      { path: ROUTES.PATIENT.PROFILE, element: <ProfilePage /> },
    ],
  },
  {
    role: 'DOCTOR',
    routes: [
      { path: ROUTES.DOCTOR.DASHBOARD, element: <DoctorDashboardPage /> },
      { path: ROUTES.DOCTOR.PATIENTS, element: <PatientManagementPage /> },
      { path: ROUTES.DOCTOR.RECORDS, element: <DoctorRecordsPage /> },
      { path: ROUTES.DOCTOR.PROFILE, element: <ProfilePage /> },
    ],
  },
  {
    role: 'NURSE',
    routes: [
      { path: ROUTES.NURSE.DASHBOARD, element: <NurseDashboardPage /> },
      { path: ROUTES.NURSE.ASSIGNED_PATIENTS, element: <AssignedPatientsPage /> },
      { path: ROUTES.NURSE.RECORDS, element: <NurseRecordsPage /> },
      { path: ROUTES.NURSE.PROFILE, element: <ProfilePage /> },
    ],
  },
  {
    role: 'SAFETY_OFFICER',
    routes: [
      { path: ROUTES.SAFETY_OFFICER.DASHBOARD, element: <SafetyOfficerDashboardPage /> },
      { path: ROUTES.SAFETY_OFFICER.RADIATION, element: <SafetyOfficerRadiationPage /> },
      { path: ROUTES.SAFETY_OFFICER.EXPOSURE_SUMMARY, element: <ExposureSummaryPage /> },
      { path: ROUTES.SAFETY_OFFICER.PROFILE, element: <ProfilePage /> },
    ],
  },
  {
    role: 'ASTRONAUT',
    routes: [
      { path: ROUTES.ASTRONAUT.DASHBOARD, element: <AstronautDashboardPage /> },
      { path: ROUTES.ASTRONAUT.MY_RADIATION, element: <PersonalRadiationHistoryPage /> },
      { path: ROUTES.ASTRONAUT.PROFILE, element: <ProfilePage /> },
    ],
  },
];

export const appRoutes: RouteObject[] = [
  // Entry & Authentication routes: Registration opens first at '/'
  {
    element: <AuthLayout />,
    children: [
      { path: ROUTES.HOME, element: <RegistrationPage /> },
      { path: ROUTES.REGISTER, element: <RegistrationPage /> },
      { path: ROUTES.LOGIN, element: <LoginPage /> },
      { path: ROUTES.PENDING_APPROVAL, element: <PendingApprovalPage /> },
    ],
  },

  // System status routes
  {
    element: <PublicLayout />,
    children: [
      { path: ROUTES.UNAUTHORIZED, element: <UnauthorizedPage /> },
      { path: ROUTES.SESSION_EXPIRED, element: <SessionExpiredPage /> },
    ],
  },

  // Protected role-based routes
  {
    element: <ProtectedRoute />,
    children: ROLE_ROUTE_GROUPS.map((group) => ({
      element: <RoleBasedRoute allowedRoles={[group.role]} />,
      children: [
        {
          element: <DashboardLayout />,
          children: group.routes,
        },
      ],
    })),
  },

  // Fallback
  {
    element: <PublicLayout />,
    children: [{ path: '*', element: <NotFoundPage /> }],
  },
];

export const router = createBrowserRouter(appRoutes);
