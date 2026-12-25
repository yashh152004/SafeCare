import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function AdminDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Administrator Dashboard"
        subtitle={ROLE_METADATA.ADMIN.description}
        phaseLabel="ADMIN Workspace"
      />

      <DashboardProfileSummary />

      <div className="sc-grid-2">
        <Card title="Three-Level Approval Queue" subtitle="Registration & restricted-access governance">
          <PlaceholderSection
            title="Pending Admin Decisions"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 2"
            folderPath="frontend/src/features/approvals/"
          />
        </Card>

        <Card title="Certificate Review & Activity History" subtitle="OCR assistance & append-only audit log">
          <PlaceholderSection
            title="Verification & Security Oversight"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 6"
            folderPath="frontend/src/features/certificate-verification/ & activity-history/"
          />
        </Card>
      </div>
    </div>
  );
}
