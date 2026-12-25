import type { MedicalRecord } from '@/types';
import type { CreateMedicalRecordPayload, RestrictedAccessRequestPayload } from '../types';

/**
 * Phase 4 Service Placeholder — Medical Records & Time-Limited Restricted Access.
 *
 * SECURITY RULE:
 * The backend must verify patient ownership, doctor-patient relationships,
 * nurse restriction rules (nurses NEVER access RESTRICTED records), and
 * restricted access expiry on EVERY request.
 */
export const medicalRecordService = {
  async listRecords(): Promise<MedicalRecord[]> {
    // TODO(Phase 4): GET /medical-records
    throw new Error('Medical records API is not implemented in Phase 1 foundation.');
  },

  async getRecordById(_recordId: string): Promise<MedicalRecord> {
    // TODO(Phase 4): GET /medical-records/{id} (backend validates expiry on every open)
    throw new Error('Medical record detail API is not implemented in Phase 1 foundation.');
  },

  async createRecord(_payload: CreateMedicalRecordPayload): Promise<MedicalRecord> {
    // TODO(Phase 4): POST /medical-records (Doctor only, authorised patient only)
    throw new Error('Create medical record API is not implemented in Phase 1 foundation.');
  },

  async requestRestrictedAccess(_payload: RestrictedAccessRequestPayload): Promise<void> {
    // TODO(Phase 4): POST /medical-records/{id}/access-requests
    throw new Error('Restricted access request API is not implemented in Phase 1 foundation.');
  },
};
