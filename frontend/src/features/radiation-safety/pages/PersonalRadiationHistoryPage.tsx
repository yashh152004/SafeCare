import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

export function PersonalRadiationHistoryPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Radiation History"
        subtitle="Review your personal radiation readings, cumulative career exposure total, and safety colour status."
      />

      <Card title="Personal Exposure Status">
        <PlaceholderSection
          title="No exposure total recorded yet"
          description="Your cumulative career exposure total (mSv) and safety colour status will be displayed here once readings are logged by a Safety Officer."
        />
      </Card>

      <Card title="Personal Dose Readings">
        <DataTablePlaceholder
          columns={['Reading Date', 'Amount (mSv)', 'Recorded By', 'Notes']}
          emptyMessage="No personal radiation readings have been recorded yet."
        />
      </Card>
    </div>
  );
}
