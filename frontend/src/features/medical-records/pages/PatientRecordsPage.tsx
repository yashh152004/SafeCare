import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { RecordDetailsPlaceholder } from '../components/MedicalRecordPlaceholders';

export function PatientRecordsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Medical Records"
        subtitle="View personal medical records recorded by your authorised doctors."
      />

      <Card title="Personal Medical Records">
        <DataTablePlaceholder
          columns={['Record Title', 'Authoring Doctor', 'Classification', 'Created At', 'Actions']}
          emptyMessage="No medical records are available on your account yet."
        />
      </Card>

      <RecordDetailsPlaceholder />
    </div>
  );
}
