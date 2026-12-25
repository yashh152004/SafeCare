import type { ConnectionStatus, PatientDoctorConnection } from '@/types';

/**
 * Phase 3 feature-local types for Patient–Doctor Connections & Nurse Assignment.
 * Shared ConnectionStatus and PatientDoctorConnection live in '@/types'.
 */
export interface DoctorSearchQuery {
  query?: string;
}

export interface ConnectionDecisionPayload {
  connectionId: string;
  status: Extract<ConnectionStatus, 'ACCEPTED' | 'REJECTED'>;
}

export interface NurseAssignmentPayload {
  connectionId: string;
  nurseId: string;
}

export type ConnectionItem = PatientDoctorConnection;
