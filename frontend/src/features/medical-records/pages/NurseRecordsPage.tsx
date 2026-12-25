import { Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { RecordDetailsPlaceholder } from '../components/MedicalRecordPlaceholders';

/**
 * Phase 4 Placeholder Page — Nurse Medical Records (/nurse/records).
 * Nurses can view ONLY normal medical records of assigned patients.
 */
export function NurseRecordsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Assigned Patient Records"
        subtitle="View normal medical records for patients explicitly assigned to you."
        phaseLabel="Phase 4 Placeholder"
      />

      <Alert variant="info" title="Restricted Records Excluded">
        Nurses are permitted to view NORMAL records of assigned patients only. Restricted records
        are never accessible to nurse accounts and are blocked on the server.
      </Alert>

      <Card title="Normal Medical Records">
        <DataTablePlaceholder
          columns={['Patient', 'Record Title', 'Classification', 'Created At', 'Actions']}
          emptyMessage="Normal medical records for assigned patients will load here in Phase 4."
        />
      </Card>

      <RecordDetailsPlaceholder />
    </div>
  );
}
