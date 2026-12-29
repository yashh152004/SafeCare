import { apiClient } from '@/services/api';
import type {
  CorrectReadingPayload,
  CreateRadiationReadingPayload,
  DoseChangeItem,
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

  async getAllReadings(): Promise<RadiationReadingItem[]> {
    const response = await apiClient.get<RadiationReadingItem[]>('/doses/all');
    return response.data;
  },

  async getChanges(): Promise<DoseChangeItem[]> {
    const response = await apiClient.get<DoseChangeItem[]>('/doses/changes');
    return response.data;
  },

  async correctReading(id: string, payload: CorrectReadingPayload): Promise<RadiationReadingItem> {
    const response = await apiClient.put<RadiationReadingItem>(`/doses/${id}`, payload, {
      withXSRFToken: true,
    });
    return response.data;
  },

  async deleteReading(id: string): Promise<void> {
    await apiClient.delete(`/doses/${id}`, { withXSRFToken: true });
  },

  async getPersonalRadiationHistory(): Promise<RadiationSummaryItem> {
    const response = await apiClient.get<RadiationSummaryItem>('/doses/me');
    return response.data;
  },
};