import type { RadiationReading, RadiationSummary } from '@/types';
import type { CreateRadiationReadingPayload } from '../types';

/**
 * Phase 5 Service Placeholder — Radiation Exposure Tracking.
 *
 * Agreed Endpoints:
 * - POST /doses          (Safety Officer only, amountMsv > 0)
 * - GET  /doses/summary  (Safety Officer only, dynamic cumulative totals + GREEN/AMBER/RED)
 * - GET  /doses/me       (Authenticated user, personal readings + dynamic total + status)
 */
export const radiationService = {
  async addReading(_payload: CreateRadiationReadingPayload): Promise<RadiationReading> {
    // TODO(Phase 5): POST /doses via apiClient
    throw new Error('Radiation reading creation API is not implemented in Phase 1 foundation.');
  },

  async getExposureSummary(): Promise<RadiationSummary[]> {
    // TODO(Phase 5): GET /doses/summary via apiClient
    throw new Error('Radiation exposure summary API is not implemented in Phase 1 foundation.');
  },

  async getPersonalRadiationHistory(): Promise<RadiationSummary> {
    // TODO(Phase 5): GET /doses/me via apiClient
    throw new Error('Personal radiation history API is not implemented in Phase 1 foundation.');
  },
};
