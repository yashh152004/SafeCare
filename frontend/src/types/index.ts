/**
 * SafeCare Space — Shared Domain Types & Contracts
 *
 * IMPORTANT:
 * Do NOT duplicate User, UserRole, or AccountStatus inside feature folders.
 * Import these shared definitions from '@/types'.
 */

export type UserRole =
  | 'ADMIN'
  | 'PATIENT'
  | 'DOCTOR'
  | 'SAFETY_OFFICER';

/** Roles allowed to register via the public registration workflow (ADMIN excluded). */
export type PublicRegistrableRole = Exclude<UserRole, 'ADMIN'>;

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

export type ConnectionStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'ENDED';

export type RadiationStatus = 'GREEN' | 'AMBER' | 'RED';

/**
 * Safe authenticated user profile contract matching backend UserProfileResponse.
 * Never includes passwordHash or private certificateReference.
 */
export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  accountStatus: AccountStatus;
  dateOfBirth?: string;
  gender?: string;
  registrationNumber?: string;
  specialisation?: string;
  qualification?: string;
  organisation?: string;
  createdAt?: string;
  updatedAt?: string;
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

/** One patient-doctor connection. Dates are ISO text; null means not set. */
export interface PatientDoctorConnection {
  id: string;
  status: ConnectionStatus;
  patientName: string;
  doctorName: string;
  doctorSpecialisation: string | null;
  doctorOrganisation: string | null;
  requestedAt: string;
  decidedAt: string | null;
  appointmentAt: string | null;
  endedBy: 'PATIENT' | 'DOCTOR' | null;
  endReason: string | null;
  endedAt: string | null;
}

export interface MedicalRecordFile {
  id: string;
  fileName: string;
  sizeBytes: number;
}

/**
 * One medical record. The title is null while a restricted record is not open.
 * Details and files are filled in only when one record is opened, not in lists.
 */
export interface MedicalRecord {
  id: string;
  patientName: string;
  doctorName: string;
  title: string | null;
  details: string | null;
  files: MedicalRecordFile[];
  restricted: boolean;
  access: 'OPEN' | 'PENDING' | 'LOCKED';
  accessUntil: string | null;
  rejectionReason: string | null;
  canEdit: boolean;
  createdAt: string;
  updatedAt: string;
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
  measurementPeriod: 'LAST_12_MONTHS';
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
  | 'users'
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
  | 'profile'
  | 'shield';

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: NavIconName;
  roles: UserRole[];
  phaseTag?: string;
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export interface ApiErrorResponse {
  status: number;
  code?: string;
  message: string;
  fieldErrors?: Record<string, string>;
  timestamp?: string;
}
