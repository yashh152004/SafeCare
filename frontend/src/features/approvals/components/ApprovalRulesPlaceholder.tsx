import { Card, PlaceholderSection } from '@/components/common';

/**
 * Reusable Phase 2 component placeholder describing the three-admin voting rules.
 */
export function ApprovalRulesPlaceholder() {
  return (
    <Card title="Three-Level Approval Rules" subtitle="Enforced server-side in Phase 2">
      <PlaceholderSection
        title="Governance Checklist"
        description="Pending registrations and restricted-access requests follow strict multi-admin governance."
        phase="Phase 2"
        folderPath="frontend/src/features/approvals/"
        plannedItems={[
          'All three independent administrators (Admin 1, Admin 2, Admin 3) must approve before activation',
          'A single rejection blocks account activation and requires a recorded reason',
          'Each administrator can vote only once per request and cannot vote on their own registration',
          'All decisions are stored with administrator identity and timestamp',
        ]}
      />
    </Card>
  );
}
