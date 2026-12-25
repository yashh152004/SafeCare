import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { RecordDetailsPlaceholder } from '../components/MedicalRecordPlaceholders';

/**
 * Phase 4 Placeholder Page — Patient Medical Records (/patient/records).
 * Patients can view only their own records (enforced on backend).
 */
export function PatientRecordsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Medical Records"
        subtitle="View personal medical records recorded by your authorised doctors."
        phaseLabel="Phase 4 Placeholder"
      />

      <Card title="Personal Medical Record List">
        <DataTablePlaceholder
          columns={['Record Title', 'Authoring Doctor', 'Classification', 'Created At', 'Actions']}
          emptyMessage="Your medical records will load here in Phase 4."
        />
      </Card>

      <RecordDetailsPlaceholder />
    </div>
  );
}
