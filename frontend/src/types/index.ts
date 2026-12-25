/**
 * SafeCare Space — Shared Domain Types & Contracts
 *
 * IMPORTANT:
 * Do NOT duplicate User, UserRole, or other shared types inside feature folders.
 * Import these shared definitions from '@/types'.
 */

/**
 * Supported application roles matching the six role-based dashboards.
 * Note: The three independent administrators (Admin 1, Admin 2, Admin 3) share the
 * 'ADMIN' role and dashboard, distinguished by their account ID and optional adminSlot.
 */
export type UserRole =
  | 'ADMIN'
  | 'PATIENT'
  | 'DOCTOR'
  | 'NURSE'
  | 'SAFETY_OFFICER'
  | 'ASTRONAUT';

export type AccountStatus =
  | 'PENDING_APPROVAL'
  | 'ACTIVE'
  | 'REJECTED'
  | 'SUSPENDED';

export type ApprovalStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED';

export type ApprovalRequestType = 'REGISTRATION' | 'RESTRICTED_ACCESS';

export type ConnectionStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export type RecordClassification = 'NORMAL' | 'RESTRICTED';

export type RadiationStatus = 'GREEN' | 'AMBER' | 'RED';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  /** Optional 1 | 2 | 3 identifier for the three independent admin accounts */
  adminSlot?: 1 | 2 | 3;
  /** Doctor licence number (applicable when role === 'DOCTOR') */
  licenceNumber?: string;
  /** Secure reference to uploaded certificate (applicable when role === 'DOCTOR') */
  certificateRef?: string;
  createdAt?: string;
}

export interface ApprovalRequest {
  id: string;
  requestType: ApprovalRequestType;
  targetUserId: string;
  requestedById?: string;
  medicalRecordId?: string;
  status: ApprovalStatus;
  reason?: string;
  expiresAt?: string;
  approvalsCount?: number;
  requiredApprovals?: number;
  createdAt: string;
}

export interface PatientDoctorConnection {
  id: string;
  patientId: string;
  doctorId: string;
  assignedNurseId?: string | null;
  status: ConnectionStatus;
  createdAt: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  createdByDoctorId: string;
  title: string;
  summary: string;
  classification: RecordClassification;
  createdAt: string;
  updatedAt?: string;
}

export interface RadiationReading {
  id: string;
  personId: string;
  amountMsv: number;
  readingDate: string;
  note?: string;
  recordedById?: string;
  createdAt?: string;
}

export interface RadiationSummary {
  personId: string;
  personName?: string;
  role: UserRole;
  measurementPeriod: 'LAST_12_MONTHS' | 'CAREER';
  totalMsv: number;
  status: RadiationStatus;
  statusMessage?: string;
  readings?: RadiationReading[];
}

export interface AuditEvent {
  id: string;
  actorUserId?: string;
  actorName?: string;
  eventType: string;
  targetEntity?: string;
  targetEntityId?: string;
  outcome: 'SUCCESS' | 'FAILURE' | 'ALERT';
  details?: string;
  createdAt: string;
}

export type NavIconName =
  | 'dashboard'
  | 'approvals'
  | 'history'
  | 'certificate'
  | 'activity'
  | 'doctors'
  | 'connections'
  | 'records'
  | 'patients'
  | 'radiation'
  | 'summary'
  | 'shield';

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: NavIconName;
  /** Phase tag shown for team clarity during phased development */
  phaseTag?: string;
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export interface ApiErrorResponse {
  status: number;
  message: string;
  code?: string;
  timestamp?: string;
}
