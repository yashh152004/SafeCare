import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

export function ExposureSummaryPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Exposure Summary"
        subtitle="Review cumulative radiation exposure totals and safety colour status across personnel."
      />

      <Card title="Personnel Cumulative Exposure">
        <DataTablePlaceholder
          columns={[
            'Person',
            'Role',
            'Measurement Period',
            'Cumulative Total (mSv)',
            'Status',
            'Notice',
          ]}
          emptyMessage="No cumulative exposure summaries available yet."
        />
      </Card>
    </div>
  );
}
