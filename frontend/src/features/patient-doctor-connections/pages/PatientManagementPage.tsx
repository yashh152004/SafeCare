import { PageHeader } from '@/components/common';
import { DoctorPatientsPanel } from '../components/DoctorPatientsPanel';

export function PatientManagementPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Patients"
        subtitle="Review new requests, set appointments and see your connected patients."
      />
      <DoctorPatientsPanel />
    </div>
  );
}
