import { Card, PageHeader, PlaceholderSection, Tabs, type TabItem } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function AstronautDashboardPage() {
  const tabs: TabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <div className="sc-stack">
          <DashboardProfileSummary />
          <Alert variant="info" title="Career Exposure Monitoring">
            Mission radiation readings are tracked across your cumulative career exposure profile
            and logged by authorised Safety Officers.
          </Alert>
          <div className="sc-grid-2">
            <Card title="Career Exposure Status" subtitle="Cumulative career total">
              <PlaceholderSection
                title="No exposure summary available yet"
                description="Your cumulative career radiation total and colour status will appear here once readings are logged."
              />
            </Card>
            <Card title="Mission Readings" subtitle="Personal dose log">
              <PlaceholderSection
                title="No mission readings recorded"
                description="Individual post-mission dose readings will appear under My Radiation History."
              />
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: 'career-exposure',
      label: 'Career Exposure',
      content: (
        <Card title="Personal Career Exposure Status">
          <PlaceholderSection
            title="No exposure total recorded yet"
            description="Your cumulative career radiation exposure total (mSv) and demonstration safety colour status will display here once a Safety Officer enters mission readings."
          />
        </Card>
      ),
    },
    {
      id: 'history',
      label: 'My Radiation History',
      content: (
        <Card title="Personal Dose Readings">
          <DataTablePlaceholder
            columns={['Reading Date', 'Amount (mSv)', 'Recorded By', 'Notes']}
            emptyMessage="No personal radiation readings have been recorded yet."
          />
        </Card>
      ),
    },
  ];

  return (
    <div className="sc-stack">
      <PageHeader title="Astronaut Dashboard" subtitle={ROLE_METADATA.ASTRONAUT.description} />
      <Tabs items={tabs} defaultTabId="overview" ariaLabel="Astronaut workspace sections" />
    </div>
  );
}
