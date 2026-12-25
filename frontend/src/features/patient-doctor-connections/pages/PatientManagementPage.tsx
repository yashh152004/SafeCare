import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { NurseAssignmentPlaceholder } from '../components/NurseAssignmentPlaceholder';

/**
 * Phase 3 Placeholder Page — Doctor Patient Management (/doctor/patients).
 * TODO(Phase 3): Accept/reject incoming requests, list connected patients, and assign nurses.
 */
export function PatientManagementPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Patients"
        subtitle="Review incoming patient requests, view connected patients, and manage nurse assignments."
        phaseLabel="Phase 3 Placeholder"
      />

      <Card title="Incoming Connection Requests" subtitle="Accept or reject patient requests">
        <DataTablePlaceholder
          columns={['Patient', 'Requested At', 'Status', 'Actions']}
          emptyMessage="Incoming patient connection requests will load here in Phase 3."
        />
      </Card>

      <Card title="Connected Patients">
        <DataTablePlaceholder
          columns={['Patient', 'Connected Since', 'Assigned Nurse', 'Actions']}
          emptyMessage="Accepted patients will appear here in Phase 3."
        />
      </Card>

      <NurseAssignmentPlaceholder />
    </div>
  );
}
