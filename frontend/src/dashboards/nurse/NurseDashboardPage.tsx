import { Card, PageHeader, PlaceholderSection, Tabs, type TabItem } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function NurseDashboardPage() {
  const tabs: TabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <div className="sc-stack">
          <DashboardProfileSummary />
          <Alert variant="info" title="Record Access Policy">
            Nurses can view standard medical records for explicitly assigned patients only.
            Restricted records are not accessible from nurse accounts.
          </Alert>
          <div className="sc-grid-2">
            <Card title="Assigned Patients" subtitle="Doctor-assigned care roster">
              <PlaceholderSection
                title="No assigned patients yet"
                description="Patients assigned to you by a supervising doctor will appear here."
              />
            </Card>
            <Card title="Standard Medical Records" subtitle="Authorised clinical records">
              <PlaceholderSection
                title="No records to display"
                description="Standard medical records for your assigned patients will appear here."
              />
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: 'assigned-patients',
      label: 'Assigned Patients',
      content: (
        <Card title="Assigned Patient Roster">
          <DataTablePlaceholder
            columns={['Patient', 'Supervising Doctor', 'Assigned Since', 'Actions']}
            emptyMessage="No patients are currently assigned to you."
          />
        </Card>
      ),
    },
    {
      id: 'records',
      label: 'Medical Records',
      content: (
        <div className="sc-stack">
          <Card title="Standard Medical Records">
            <DataTablePlaceholder
              columns={['Patient', 'Record Title', 'Classification', 'Created At', 'Actions']}
              emptyMessage="No standard medical records available for assigned patients."
            />
          </Card>
          <Card title="Record Details">
            <PlaceholderSection
              title="No record selected"
              description="Select a standard medical record above to view its clinical summary."
            />
          </Card>
        </div>
      ),
    },
  ];

  return (
    <div className="sc-stack">
      <PageHeader title="Nurse Dashboard" subtitle={ROLE_METADATA.NURSE.description} />
      <Tabs items={tabs} defaultTabId="overview" ariaLabel="Nurse workspace sections" />
    </div>
  );
}
