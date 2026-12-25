import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { ROLE_METADATA } from '@/constants';

/**
 * Administrator Dashboard Placeholder (Admin 1 / Admin 2 / Admin 3).
 * TODO(Phase 2 & Phase 6): Connect pending three-admin approval summaries,
 * certificate review entry points, and security alert summaries from backend APIs.
 */
export function AdminDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Administrator Dashboard"
        subtitle={ROLE_METADATA.ADMIN.description}
        phaseLabel="Foundation Placeholder"
      />

      <div className="sc-grid-2">
        <Card title="Three-Level Approval Queue" subtitle="Registration & restricted-access governance">
          <PlaceholderSection
            title="Pending Admin Decisions"
            description="Reserved for pending user registration and special medical-record access requests requiring three independent administrator approvals."
            phase="Phase 2"
            folderPath="frontend/src/features/approvals/"
            plannedItems={[
              'Pending registration applications across all user roles',
              'Restricted medical record temporary-access requests',
              'Per-administrator voting status and mandatory rejection reasons',
            ]}
          />
        </Card>

        <Card title="Certificate & Activity Oversight" subtitle="Consistency assistance and audit review">
          <PlaceholderSection
            title="Verification & Security Monitoring"
            description="Reserved for doctor certificate consistency checks (OCR assistance) and append-only platform activity and security alerts."
            phase="Phase 6"
            folderPath="frontend/src/features/certificate-verification/ & activity-history/"
            plannedItems={[
              'Doctor certificate consistency check queue',
              'Failed-login alert feed (5+ failed attempts)',
              'Unusual record-access alert feed (10+ opens in 10 minutes)',
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
