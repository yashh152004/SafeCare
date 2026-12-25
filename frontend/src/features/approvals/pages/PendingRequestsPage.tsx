import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { ApprovalRulesPlaceholder } from '../components/ApprovalRulesPlaceholder';

export function PendingRequestsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Pending Approvals"
        subtitle="Review pending user registrations and restricted medical-record access requests."
      />

      <Card title="Pending Requests Queue" subtitle="Awaiting administrator review">
        <DataTablePlaceholder
          columns={[
            'Request ID',
            'Type',
            'Applicant / Target',
            'Role',
            'Votes Progress',
            'Submitted At',
            'Actions',
          ]}
          emptyMessage="There are no pending approval requests at this time."
        />
      </Card>

      <ApprovalRulesPlaceholder />
    </div>
  );
}
