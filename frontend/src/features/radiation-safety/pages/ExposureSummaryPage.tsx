import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

/**
 * Phase 5 Placeholder Page — Exposure Summary (/safety-officer/exposure-summary).
 * TODO(Phase 5): Fetch dynamic summaries from GET /doses/summary and display
 * GREEN / AMBER / RED status badges without storing totals on the client.
 */
export function ExposureSummaryPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Exposure Summary"
        subtitle="View dynamically calculated cumulative radiation exposure and colour status across personnel."
        phaseLabel="Phase 5 Placeholder"
      />

      <Card title="Personnel Cumulative Exposure" subtitle="GET /doses/summary integration point">
        <DataTablePlaceholder
          columns={[
            'Person',
            'Role',
            'Measurement Period',
            'Cumulative Total (mSv)',
            'Status',
            'Notice',
          ]}
          emptyMessage="Dynamic exposure totals and GREEN/AMBER/RED status will render here in Phase 5."
        />
      </Card>

      <PlaceholderSection
        title="Threshold Reference & Filtering"
        description="Reserved for filtering exposure summaries by role (hospital staff vs. astronauts) and status (GREEN, AMBER, RED). Administrators cannot override radiation limits."
        phase="Phase 5"
        folderPath="frontend/src/features/radiation-safety/"
      />
    </div>
  );
}
