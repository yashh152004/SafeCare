/** What the doctor types when adding or changing a record. */
export interface RecordInput {
  title: string;
  details: string;
  restricted: boolean;
}

export interface NewRecordInput extends RecordInput {
  patientId: string;
}

export interface PatientOption {
  id: string;
  fullName: string;
}
