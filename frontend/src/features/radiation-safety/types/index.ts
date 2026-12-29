import type { RadiationReading, RadiationSummary } from '@/types';

/**
 * Phase 5 feature-local types for Radiation Safety Management.
 * Shared RadiationReading and RadiationSummary definitions live in '@/types'.
 */
export interface CreateRadiationReadingPayload {
  personId: string;
  amountMsv: number;
  readingDate: string;
  note?: string;
}

export type RadiationSummaryItem = RadiationSummary;

/** A reading plus the person's name, as the server sends it. */
export type RadiationReadingItem = RadiationReading & { personName: string };
export type CorrectReadingPayload = Omit<CreateRadiationReadingPayload, 'personId'>;

export interface DoseChangeItem {
  id: string;
  changedBy: string;
  action: string;
  details: string;
  createdAt: string;
}
