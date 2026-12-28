import { apiClient } from '@/services/api';
import type {
  CreateRadiationReadingPayload,
  RadiationReadingItem,
  RadiationSummaryItem,
} from '../types';

/** All radiation requests to the server. */
export const radiationService = {
  async addReading(payload: CreateRadiationReadingPayload): Promise<RadiationReadingItem> {
    const response = await apiClient.post<RadiationReadingItem>('/doses', payload, {
      withXSRFToken: true,
    });
    return response.data;
  },

  async getExposureSummary(): Promise<RadiationSummaryItem[]> {
    const response = await apiClient.get<RadiationSummaryItem[]>('/doses/summary');
    return response.data;
  },

  async getRecentReadings(): Promise<RadiationReadingItem[]> {
    const response = await apiClient.get<RadiationReadingItem[]>('/doses/recent');
    return response.data;
  },

  async getPersonalRadiationHistory(): Promise<RadiationSummaryItem> {
    const response = await apiClient.get<RadiationSummaryItem>('/doses/me');
    return response.data;
  },
};