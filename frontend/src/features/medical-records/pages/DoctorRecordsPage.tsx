import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import {
  AccessApprovalPlaceholder,
  AddRecordPlaceholder,
  RecordDetailsPlaceholder,
  RestrictedAccessRequestPlaceholder,
} from '../components/MedicalRecordPlaceholders';

/**
 * Phase 4 Placeholder Page — Doctor Medical Records (/doctor/records).
 */
export function DoctorRecordsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Patient Medical Records"
        subtitle="Add records for connected patients, inspect authorised records, and request time-limited restricted access."
        phaseLabel="Phase 4 Placeholder"
      />

      <Card title="Authorised Patient Records">
        <DataTablePlaceholder
          columns={['Patient', 'Title', 'Classification', 'Access Window', 'Updated At', 'Actions']}
          emptyMessage="Authorised patient medical records will load here in Phase 4."
        />
      </Card>

      <div className="sc-grid-2">
        <AddRecordPlaceholder />
        <RecordDetailsPlaceholder />
      </div>

      <div className="sc-grid-2">
        <RestrictedAccessRequestPlaceholder />
        <AccessApprovalPlaceholder />
      </div>
    </div>
  );
}
