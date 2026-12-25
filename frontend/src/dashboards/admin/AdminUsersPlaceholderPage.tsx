import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

/**
 * Phase 1B Placeholder Page — Admin User Management (/admin/users).
 * Actual user administration and approval actions are implemented in Phase 2.
 */
export function AdminUsersPlaceholderPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="User Management"
        subtitle="Centralised oversight of registered platform accounts across roles."
        phaseLabel="Phase 2 Placeholder"
      />

      <Card title="Registered Accounts" subtitle="Placeholder table for Phase 2 implementation">
        <DataTablePlaceholder
          columns={['Full Name', 'Email', 'Role', 'Account Status', 'Registered At', 'Actions']}
          emptyMessage="Your dashboard is ready. User management will be available when Phase 2 is completed."
        />
      </Card>

      <PlaceholderSection
        title="Account Governance Controls"
        description="Your dashboard is ready. This module will be available when its development phase is completed."
        phase="Phase 2"
        folderPath="frontend/src/features/approvals/"
      />
    </div>
  );
}
