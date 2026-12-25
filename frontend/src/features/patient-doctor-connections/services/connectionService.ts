import type { PatientDoctorConnection, User } from '@/types';
import type {
  ConnectionDecisionPayload,
  DoctorSearchQuery,
  NurseAssignmentPayload,
} from '../types';

/**
 * Phase 3 Service Placeholder — Patient–Doctor Connections & Nurse Assignment.
 * TODO(Phase 3): Connect to Spring Boot /connections endpoints using '@/services/api'.
 */
export const connectionService = {
  async searchApprovedDoctors(_params?: DoctorSearchQuery): Promise<User[]> {
    // TODO(Phase 3): GET /connections/doctors
    throw new Error('Doctor search API is not implemented in Phase 1 foundation.');
  },

  async createConnectionRequest(_doctorId: string): Promise<PatientDoctorConnection> {
    // TODO(Phase 3): POST /connections/requests
    throw new Error('Connection request API is not implemented in Phase 1 foundation.');
  },

  async getMyConnections(): Promise<PatientDoctorConnection[]> {
    // TODO(Phase 3): GET /connections/me
    throw new Error('Connections list API is not implemented in Phase 1 foundation.');
  },

  async respondToRequest(_payload: ConnectionDecisionPayload): Promise<void> {
    // TODO(Phase 3): PATCH /connections/{id}/decision
    throw new Error('Connection decision API is not implemented in Phase 1 foundation.');
  },

  async assignNurse(_payload: NurseAssignmentPayload): Promise<void> {
    // TODO(Phase 3): PUT /connections/{id}/nurse (one nurse per patient per doctor relationship)
    throw new Error('Nurse assignment API is not implemented in Phase 1 foundation.');
  },
};
