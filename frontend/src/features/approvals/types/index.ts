import type { AccountStatus, ApprovalStatus, UserRole } from '@/types';

export type ApprovalDecision = 'APPROVED' | 'REJECTED';

export interface ApprovalVotePayload {
  requestId: string;
  decision: ApprovalDecision;
  reason?: string;
}

export interface ApprovalVoteRecord {
  id: string;
  adminUserId: string;
  adminName: string;
  adminEmail: string;
  decision: ApprovalDecision;
  reason?: string;
  decidedAt: string;
}

/** A doctor's request to open a restricted record. It never contains the record's title or text. */
export interface AccessRequest {
  id: string;
  status: ApprovalStatus;
  doctorName: string;
  patientName: string;
  recordAuthorName: string;
  recordCreatedAt: string | null;
  accessReason: string;
  approvalsCount: number;
  requiredApprovals: number;
  approvedBy: string[];
  currentAdminDecision: ApprovalDecision | null;
  rejectionReason: string | null;
  createdAt: string;
  expiresAt: string | null;
}

export interface DoctorApprovalRequest {
  id: string;
  requestType: string;
  status: ApprovalStatus;
  targetUserId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantRole: UserRole;
  applicantAccountStatus: AccountStatus;
  registrationNumber?: string;
  specialisation?: string;
  qualification?: string;
  organisation?: string;
  hasCertificate: boolean;
  approvalsCount: number;
  requiredApprovals: number;
  currentAdminHasVoted: boolean;
  currentAdminDecision?: ApprovalDecision;
  rejectionReason?: string;
  votes: ApprovalVoteRecord[];
  createdAt: string;
  updatedAt: string;
}
