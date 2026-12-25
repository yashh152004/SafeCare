import type { MedicalRecord, RecordClassification } from '@/types';

/**
 * Phase 4 feature-local types for Medical Records and Restricted Access.
 * Shared MedicalRecord and RecordClassification definitions live in '@/types'.
 */
export interface CreateMedicalRecordPayload {
  patientId: string;
  title: string;
  summary: string;
  classification: RecordClassification;
}

export interface RestrictedAccessRequestPayload {
  medicalRecordId: string;
  reason: string;
  requestedDurationMinutes: number;
}

export type MedicalRecordListItem = MedicalRecord;
