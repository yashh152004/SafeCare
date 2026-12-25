import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

export function ApprovalHistoryPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Approval History"
        subtitle="Record of completed administrator approval and rejection decisions."
      />

      <Card title="Decision History">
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
          emptyMessage="No completed approval decisions to display."
        />
      </Card>
    </div>
  );
}
