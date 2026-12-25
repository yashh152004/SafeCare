import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

/**
 * Phase 3 Placeholder Page — Nurse Assigned Patients (/nurse/assigned-patients).
 * TODO(Phase 3): List patients assigned to the authenticated nurse by doctors.
 */
export function AssignedPatientsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Assigned Patients"
        subtitle="View patients assigned to you by authorised doctors."
        phaseLabel="Phase 3 Placeholder"
      />

      <Card title="Assigned Patient Roster">
        <DataTablePlaceholder
          columns={['Patient', 'Supervising Doctor', 'Assigned Since', 'Actions']}
          emptyMessage="Assigned patients will appear here once Phase 3 backend integration is complete."
        />
      </Card>
    </div>
  );
}
