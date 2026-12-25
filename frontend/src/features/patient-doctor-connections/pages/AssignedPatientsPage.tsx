import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

export function AssignedPatientsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Assigned Patients"
        subtitle="View patients currently assigned to you by supervising doctors."
      />

      <Card title="Assigned Patient Roster">
        <DataTablePlaceholder
          columns={['Patient', 'Supervising Doctor', 'Assigned Since', 'Actions']}
          emptyMessage="No patients are currently assigned to you."
        />
      </Card>
    </div>
  );
}
