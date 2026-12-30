import { apiClient } from '@/services/api';
import type { MedicalRecord, MedicalRecordFile } from '@/types';
import type { NewRecordInput, PatientOption, RecordInput } from '../types';

const URL_BASE = '/medical-records';
const withToken = { withXSRFToken: true };

/** All medical record requests. The server checks access every time a record or file is opened. */
export const medicalRecordService = {
  async list(): Promise<MedicalRecord[]> {
    return (await apiClient.get<MedicalRecord[]>(URL_BASE)).data;
  },

  async open(id: string): Promise<MedicalRecord> {
    return (await apiClient.get<MedicalRecord>(`${URL_BASE}/${id}`)).data;
  },

  async connectedPatients(): Promise<PatientOption[]> {
    return (await apiClient.get<PatientOption[]>(`${URL_BASE}/patients`)).data;
  },

  async create(input: NewRecordInput): Promise<MedicalRecord> {
    return (await apiClient.post<MedicalRecord>(URL_BASE, input, withToken)).data;
  },

  async change(id: string, input: RecordInput): Promise<MedicalRecord> {
    return (await apiClient.put<MedicalRecord>(`${URL_BASE}/${id}`, input, withToken)).data;
  },

  async addFile(id: string, file: File): Promise<void> {
    const form = new FormData();
    form.append('file', file);
    await apiClient.post(`${URL_BASE}/${id}/files`, form, {
      ...withToken,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  async downloadFile(id: string, file: MedicalRecordFile): Promise<void> {
    const { data } = await apiClient.get<Blob>(`${URL_BASE}/${id}/files/${file.id}`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.fileName;
    link.click();
    window.URL.revokeObjectURL(url);
  },

  async requestAccess(id: string, reason: string): Promise<void> {
    await apiClient.post(`${URL_BASE}/${id}/access-requests`, { reason }, withToken);
  },
};
