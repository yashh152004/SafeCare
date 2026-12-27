import { PageHeader } from '@/components/common';
import { RecordsPanel } from '../components/RecordsPanel';

export function PatientRecordsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Medical Records"
        subtitle="Read the records and files your doctors have added."
      />
      <RecordsPanel viewer="PATIENT" />
    </div>
  );
}
