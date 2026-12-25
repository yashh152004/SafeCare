import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import {
  AccessApprovalPlaceholder,
  AddRecordPlaceholder,
  RecordDetailsPlaceholder,
  RestrictedAccessRequestPlaceholder,
} from '../components/MedicalRecordPlaceholders';

export function DoctorRecordsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Patient Medical Records"
        subtitle="Manage clinical records for your connected patients and request temporary restricted access."
      />

      <Card title="Authorised Patient Records">
        <DataTablePlaceholder
          columns={['Patient', 'Title', 'Classification', 'Access Window', 'Updated At', 'Actions']}
          emptyMessage="No authorised patient records to display."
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
