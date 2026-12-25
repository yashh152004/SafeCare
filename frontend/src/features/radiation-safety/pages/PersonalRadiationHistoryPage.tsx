import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

/**
 * Phase 5 Placeholder Page — Personal Radiation History (/astronaut/my-radiation).
 * Reusable for authenticated personnel viewing their own GET /doses/me summary.
 */
export function PersonalRadiationHistoryPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Radiation History"
        subtitle="Review your personal radiation readings, cumulative career exposure total, and demonstration safety colour status."
        phaseLabel="Phase 5 Placeholder"
      />

      <PlaceholderSection
        title="Personal Exposure Status Card"
        description="Reserved for displaying backend-calculated cumulative exposure (mSv), measurement period (Whole career for astronauts; Last 12 months for hospital staff), and GREEN / AMBER / RED status."
        phase="Phase 5"
        folderPath="frontend/src/features/radiation-safety/"
      />

      <Card title="Personal Dose Readings" subtitle="GET /doses/me — personal scope enforced on backend">
        <DataTablePlaceholder
          columns={['Reading Date', 'Amount (mSv)', 'Recorded By', 'Notes']}
          emptyMessage="Your personal radiation readings will appear here in Phase 5."
        />
      </Card>
    </div>
  );
}
