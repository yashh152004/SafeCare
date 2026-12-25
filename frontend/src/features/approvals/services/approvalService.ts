import type { ApprovalRequest } from '@/types';
import type { ApprovalFilterParams, ApprovalVotePayload } from '../types';

/**
 * Phase 2 Service Placeholder — Three-Level Admin Approval.
 * TODO(Phase 2): Implement API calls via '@/services/api' against /approvals endpoints.
 */
export const approvalService = {
  async getPendingRequests(_filters?: ApprovalFilterParams): Promise<ApprovalRequest[]> {
    // TODO(Phase 2): GET /approvals/pending
    throw new Error('Approvals API is not implemented in Phase 1 foundation.');
  },

  async getApprovalHistory(_filters?: ApprovalFilterParams): Promise<ApprovalRequest[]> {
    // TODO(Phase 2): GET /approvals/history
    throw new Error('Approval history API is not implemented in Phase 1 foundation.');
  },

  async submitVote(_payload: ApprovalVotePayload): Promise<void> {
    // TODO(Phase 2): POST /approvals/{id}/vote (backend enforces 1 vote per admin,
    // no self-voting, and mandatory reason on rejection)
    throw new Error('Approval vote API is not implemented in Phase 1 foundation.');
  },
};
