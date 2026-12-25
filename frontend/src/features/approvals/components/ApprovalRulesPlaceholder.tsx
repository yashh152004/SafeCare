import { Card, PlaceholderSection } from '@/components/common';

export function ApprovalRulesPlaceholder() {
  return (
    <Card title="Approval Governance Policy" subtitle="Three-administrator verification rules">
      <PlaceholderSection
        title="Review Requirements"
        description="Pending registrations and restricted-access requests require independent review."
        plannedItems={[
          'All three independent administrators must approve before activation.',
          'A single rejection blocks activation and requires a documented reason.',
          'Each administrator may cast one vote per request and cannot vote on their own account.',
          'Every decision is recorded with administrator identity and timestamp.',
        ]}
      />
    </Card>
  );
}
