import { Card, PageHeader, PlaceholderSection, Tabs, type TabItem } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { RADIATION_DEMO_THRESHOLDS, ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function SafetyOfficerDashboardPage() {
  const tabs: TabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <div className="sc-stack">
          <DashboardProfileSummary />
          <Alert variant="warning" title="Reference Exposure Thresholds">
            Hospital Staff ({RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF.periodLabel}): Amber{' '}
            {RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF.amberMsv} mSv, Red{' '}
            {RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF.redMsv} mSv. Astronauts (
            {RADIATION_DEMO_THRESHOLDS.ASTRONAUT.periodLabel}): Amber{' '}
            {RADIATION_DEMO_THRESHOLDS.ASTRONAUT.amberMsv} mSv, Red{' '}
            {RADIATION_DEMO_THRESHOLDS.ASTRONAUT.redMsv} mSv. Reference monitoring values only.
          </Alert>
          <div className="sc-grid-2">
            <Card title="Radiation Readings" subtitle="Occupational dose logging">
              <PlaceholderSection
                title="No readings logged yet"
                description="Use the Radiation Readings tab to log and review personnel exposure entries."
              />
            </Card>
            <Card title="Exposure Summary" subtitle="Cumulative exposure monitoring">
              <PlaceholderSection
                title="No summaries available"
                description="Review cumulative exposure totals and safety colour indicators under Exposure Summary."
              />
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: 'readings',
      label: 'Radiation Readings',
      content: (
        <div className="sc-stack">
          <Card title="Record Radiation Reading">
            <PlaceholderSection
              title="Dose Reading Entry"
              description="Select a hospital staff member or astronaut and log a validated positive exposure reading (mSv) with optional notes."
            />
          </Card>
          <Card title="Recent Radiation Readings">
            <DataTablePlaceholder
              columns={['Person', 'Role', 'Amount (mSv)', 'Reading Date', 'Note']}
              emptyMessage="No radiation readings have been recorded yet."
            />
          </Card>
        </div>
      ),
    },
    {
      id: 'summary',
      label: 'Exposure Summary',
      content: (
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
      ),
    },
  ];

  return (
    <div className="sc-stack">
      <PageHeader
        title="Safety Officer Dashboard"
        subtitle={ROLE_METADATA.SAFETY_OFFICER.description}
      />
      <Tabs items={tabs} defaultTabId="overview" ariaLabel="Safety Officer workspace sections" />
    </div>
  );
}
