import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { ApprovalRulesPlaceholder } from '../components/ApprovalRulesPlaceholder';

/**
 * Phase 2 Placeholder Page — Pending Registration & Special-Access Approvals (/admin/approvals).
 * TODO(Phase 2): Connect pending requests queue, progress tracker (x / 3 votes),
 * approve action, and reject modal with mandatory reason field.
 */
export function PendingRequestsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Pending Approvals"
        subtitle="Review pending user registrations and restricted medical-record access requests."
        phaseLabel="Phase 2 Placeholder"
      />

      <Card
        title="Pending Requests Queue"
        subtitle="Awaiting decisions from Admin 1, Admin 2, and Admin 3"
      >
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
          emptyMessage="Pending approval requests will appear here once Phase 2 backend endpoints are connected."
        />
      </Card>

      <ApprovalRulesPlaceholder />
    </div>
  );
}
