import type { ApprovalRequest, ApprovalRequestType, ApprovalStatus } from '@/types';

/**
 * Phase 2 feature-local types for Three-Level Admin Approval.
 * Shared ApprovalStatus and ApprovalRequest definitions live in '@/types'.
 */
export interface ApprovalVotePayload {
  requestId: string;
  decision: 'APPROVED' | 'REJECTED';
  reason?: string;
}

export interface ApprovalFilterParams {
  status?: ApprovalStatus;
  requestType?: ApprovalRequestType;
}

export type ApprovalListItem = ApprovalRequest;
