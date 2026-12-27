export { PatientRecordsPage } from './pages/PatientRecordsPage';
export { DoctorRecordsPage } from './pages/DoctorRecordsPage';
export {
  RecordDetailsPlaceholder,
  AddRecordPlaceholder,
  RestrictedAccessRequestPlaceholder,
  AccessApprovalPlaceholder,
} from './components/MedicalRecordPlaceholders';
export { medicalRecordService } from './services/medicalRecordService';
export { useMedicalRecordsPlaceholder } from './hooks/useMedicalRecordsPlaceholder';
export type {
  CreateMedicalRecordPayload,
  RestrictedAccessRequestPayload,
  MedicalRecordListItem,
} from './types';
