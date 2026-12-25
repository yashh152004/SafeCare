import { Card, PlaceholderSection } from '@/components/common';

export function SecurityAlertsPlaceholder() {
  return (
    <Card title="Security Alerts" subtitle="Automated rule-based monitoring">
      <PlaceholderSection
        title="No active security alerts"
        description="Alerts triggered by repeated failed logins or unusual medical-record access volume will appear here."
      />
    </Card>
  );
}
