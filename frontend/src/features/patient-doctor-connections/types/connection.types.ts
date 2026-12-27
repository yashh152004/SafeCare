import type { ConnectionStatus } from '@/types';

/** One doctor in the patient's search results. */
export interface DoctorCard {
  id: string;
  fullName: string;
  specialisation: string | null;
  qualification: string | null;
  organisation: string | null;
  /** This patient's connection with the doctor, or null if there is none. */
  connectionStatus: ConnectionStatus | null;
}
