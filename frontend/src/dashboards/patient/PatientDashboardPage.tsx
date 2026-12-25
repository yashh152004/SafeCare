import { Card, PageHeader, PlaceholderSection, Tabs, type TabItem } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function PatientDashboardPage() {
  const tabs: TabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <div className="sc-stack">
          <DashboardProfileSummary />
          <div className="sc-grid-2">
            <Card title="Connected Doctors" subtitle="Your authorised care providers">
              <PlaceholderSection
                title="No connected doctors yet"
                description="Open the Find Doctors tab to browse approved doctors and send connection requests."
              />
            </Card>
            <Card title="Medical Records" subtitle="Your personal clinical history">
              <PlaceholderSection
                title="No medical records available"
                description="Medical records added by your connected doctors will appear under the Medical Records tab."
              />
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: 'doctors',
      label: 'Find Doctors',
      content: (
        <Card title="Approved Doctors Directory">
          <DataTablePlaceholder
            columns={['Doctor Name', 'Licence Reference', 'Specialisation', 'Hospital / Clinic', 'Action']}
            emptyMessage="No approved doctors are listed yet."
          />
        </Card>
      ),
    },
    {
      id: 'connections',
      label: 'My Connections',
      content: (
        <Card title="Connection Requests & Active Doctors">
          <DataTablePlaceholder
            columns={['Doctor', 'Assigned Nurse', 'Connection Status', 'Requested At']}
            emptyMessage="You have no doctor connections or pending requests yet."
          />
        </Card>
      ),
    },
    {
      id: 'records',
      label: 'Medical Records',
      content: (
        <div className="sc-stack">
          <Card title="Personal Medical Records">
            <DataTablePlaceholder
              columns={['Record Title', 'Authoring Doctor', 'Classification', 'Created At', 'Actions']}
              emptyMessage="No medical records are available on your account yet."
            />
          </Card>
          <Card title="Record Details">
            <PlaceholderSection
              title="No record selected"
              description="Select a medical record above to view its details."
            />
          </Card>
        </div>
      ),
    },
  ];

  return (
    <div className="sc-stack">
      <PageHeader title="Patient Dashboard" subtitle={ROLE_METADATA.PATIENT.description} />
      <Tabs items={tabs} defaultTabId="overview" ariaLabel="Patient workspace sections" />
    </div>
  );
}
