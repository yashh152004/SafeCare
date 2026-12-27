import { apiClient } from '@/services/api';
import type { PatientDoctorConnection } from '@/types';
import type { DoctorCard } from '../types/connection.types';

const withToken = { withXSRFToken: true };

async function change(id: string, action: string, body: object): Promise<PatientDoctorConnection> {
  const response = await apiClient.patch<PatientDoctorConnection>(
    `/connections/${id}/${action}`,
    body,
    withToken
  );
  return response.data;
}

/**
 * All patient-doctor connection requests to the server.
 * appointmentAt is Indian time, such as 2027-01-05T10:30.
 */
export const connectionService = {
  async searchDoctors(query: string): Promise<DoctorCard[]> {
    const response = await apiClient.get<DoctorCard[]>('/connections/doctors', {
      params: { query },
    });
    return response.data;
  },

  async sendRequest(doctorId: string): Promise<PatientDoctorConnection> {
    const response = await apiClient.post<PatientDoctorConnection>(
      '/connections/requests',
      { doctorId },
      withToken
    );
    return response.data;
  },

  async getMyConnections(): Promise<PatientDoctorConnection[]> {
    const response = await apiClient.get<PatientDoctorConnection[]>('/connections/me');
    return response.data;
  },

  accept: (id: string, appointmentAt: string) =>
    change(id, 'decision', { decision: 'ACCEPTED', appointmentAt }),

  reject: (id: string) => change(id, 'decision', { decision: 'REJECTED' }),

  changeAppointment: (id: string, appointmentAt: string) =>
    change(id, 'appointment', { appointmentAt }),

  end: (id: string, reason: string) => change(id, 'end', { reason }),
};
