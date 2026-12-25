import { Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { RecordDetailsPlaceholder } from '../components/MedicalRecordPlaceholders';

export function NurseRecordsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Assigned Patient Records"
        subtitle="View standard medical records for patients explicitly assigned to you."
      />

      <Alert variant="info" title="Standard Records Only">
        Nurse accounts have read access to standard medical records of assigned patients only.
        Restricted records are not accessible.
      </Alert>

      <Card title="Standard Medical Records">
        <DataTablePlaceholder
          columns={['Patient', 'Record Title', 'Classification', 'Created At', 'Actions']}
          emptyMessage="No standard medical records available for assigned patients."
        />
      </Card>

      <RecordDetailsPlaceholder />
    </div>
  );
}
