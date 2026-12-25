import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

export function AdminUsersPlaceholderPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="User Management"
        subtitle="View and oversee registered accounts across hospital staff, patients, and astronauts."
      />

      <Card title="Registered Accounts">
        <DataTablePlaceholder
          columns={['Full Name', 'Email', 'Role', 'Account Status', 'Registered At', 'Actions']}
          emptyMessage="No user accounts to display yet."
        />
      </Card>
    </div>
  );
}
