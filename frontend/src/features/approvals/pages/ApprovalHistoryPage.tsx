import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

/**
 * Phase 2 Placeholder Page — Approval History (/admin/approval-history).
 * TODO(Phase 2): Display completed approval/rejection decisions with admin identity,
 * timestamp, and rejection reasons.
 */
export function ApprovalHistoryPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Approval History"
        subtitle="Historical record of administrator approval and rejection decisions with timestamps."
        phaseLabel="Phase 2 Placeholder"
      />

      <Card title="Decision Log" subtitle="Filterable audit trail of completed three-admin reviews">
        <DataTablePlaceholder
          columns={[
            'Request ID',
            'Type',
            'Target User',
            'Final Status',
            'Administrator Votes',
            'Rejection Reason',
            'Completed At',
          ]}
          emptyMessage="Approval history records will load here in Phase 2."
        />
      </Card>

      <PlaceholderSection
        title="Filters & Detail Drawer"
        description="Reserved for filtering historical approvals by status (APPROVED, REJECTED, EXPIRED) and request type."
        phase="Phase 2"
        folderPath="frontend/src/features/approvals/"
      />
    </div>
  );
}
