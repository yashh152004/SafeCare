import { PageHeader } from '@/components/common';
import { RecordsPanel } from '../components/RecordsPanel';

export function DoctorRecordsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Patient Medical Records"
        subtitle="Add records for your connected patients, and request access to restricted ones."
      />
      <RecordsPanel viewer="DOCTOR" />
    </div>
  );
}
