import { Card, PageHeader, PlaceholderSection, Tabs, type TabItem } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function DoctorDashboardPage() {
  const tabs: TabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <div className="sc-stack">
          <DashboardProfileSummary />
          <div className="sc-grid-2">
            <Card title="Patient Connections" subtitle="Requests and active roster">
              <PlaceholderSection
                title="No connected patients yet"
                description="Incoming patient requests and nurse assignments can be managed in the tabs above."
              />
            </Card>
            <Card title="Clinical Records" subtitle="Authorised patient records">
              <PlaceholderSection
                title="No recent records"
                description="Create and view authorised patient records under the Medical Records tab."
              />
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: 'requests',
      label: 'Patient Requests',
      content: (
        <Card title="Incoming Connection Requests">
          <DataTablePlaceholder
            columns={['Patient', 'Requested At', 'Status', 'Actions']}
            emptyMessage="No incoming patient connection requests."
          />
        </Card>
      ),
    },
    {
      id: 'patients',
      label: 'My Patients & Nurses',
      content: (
        <div className="sc-stack">
          <Card title="Connected Patients">
            <DataTablePlaceholder
              columns={['Patient', 'Connected Since', 'Assigned Nurse', 'Actions']}
              emptyMessage="No connected patients yet."
            />
          </Card>
          <Card title="Nurse Assignment" subtitle="Assign one authorised nurse per patient">
            <PlaceholderSection
              title="Care Team Assignment"
              description="Select a connected patient above to assign or update their designated nurse."
            />
          </Card>
        </div>
      ),
    },
    {
      id: 'records',
      label: 'Medical Records',
      content: (
        <div className="sc-stack">
          <Card title="Authorised Patient Records">
            <DataTablePlaceholder
              columns={['Patient', 'Title', 'Classification', 'Access Window', 'Updated At', 'Actions']}
              emptyMessage="No authorised patient records to display."
            />
          </Card>
          <div className="sc-grid-2">
            <Card title="Add Medical Record">
              <PlaceholderSection
                title="New Clinical Record"
                description="Add standard or restricted medical records for your connected patients."
              />
            </Card>
            <Card title="Restricted Access Requests">
              <PlaceholderSection
                title="Temporary Access"
                description="Request time-limited access to restricted patient medical records."
              />
            </Card>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="sc-stack">
      <PageHeader title="Doctor Dashboard" subtitle={ROLE_METADATA.DOCTOR.description} />
      <Tabs items={tabs} defaultTabId="overview" ariaLabel="Doctor workspace sections" />
    </div>
  );
}
