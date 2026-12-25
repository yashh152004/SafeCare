import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { NurseAssignmentPlaceholder } from '../components/NurseAssignmentPlaceholder';

export function PatientManagementPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Patients"
        subtitle="Review incoming patient requests, view connected patients, and manage nurse assignments."
      />

      <Card title="Incoming Connection Requests">
        <DataTablePlaceholder
          columns={['Patient', 'Requested At', 'Status', 'Actions']}
          emptyMessage="No incoming patient connection requests."
        />
      </Card>

      <Card title="Connected Patients">
        <DataTablePlaceholder
          columns={['Patient', 'Connected Since', 'Assigned Nurse', 'Actions']}
          emptyMessage="No connected patients yet."
        />
      </Card>

      <NurseAssignmentPlaceholder />
    </div>
  );
}
