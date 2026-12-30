import { apiClient } from '@/services/api';
import type { AccessRequest, ApprovalVotePayload, DoctorApprovalRequest } from '../types';

/**
 * Three-Admin Doctor Approval Service.
 * All endpoints are strictly protected by ADMIN role on the Spring Boot backend.
 */
export const approvalService = {
  async getPendingRequests(): Promise<DoctorApprovalRequest[]> {
    const { data } = await apiClient.get<DoctorApprovalRequest[]>('/admin/approvals/pending');
    return data;
  },

  async getApprovalHistory(): Promise<DoctorApprovalRequest[]> {
    const { data } = await apiClient.get<DoctorApprovalRequest[]>('/admin/approvals/history');
    return data;
  },

  /** Doctors asking to open restricted medical records. */
  async getAccessRequests(): Promise<AccessRequest[]> {
    const { data } = await apiClient.get<AccessRequest[]>('/admin/approvals/access-requests');
    return data;
  },

  async submitVote(payload: ApprovalVotePayload): Promise<DoctorApprovalRequest> {
    const { data } = await apiClient.post<DoctorApprovalRequest>(
      `/admin/approvals/${payload.requestId}/vote`,
      {
        decision: payload.decision,
        reason: payload.reason?.trim() || undefined,
      }
    );
    return data;
  },

  async fetchCertificateBlobUrl(requestId: string): Promise<string> {
    const { data } = await apiClient.get<Blob>(`/admin/approvals/${requestId}/certificate`, {
      responseType: 'blob',
    });
    return URL.createObjectURL(data);
  },
};
