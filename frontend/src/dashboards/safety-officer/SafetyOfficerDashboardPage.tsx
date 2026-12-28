import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROLE_METADATA, ROUTES } from '@/constants';
import { radiationService, type RadiationSummaryItem } from '@/features/radiation-safety';
import { extractApiError } from '@/services/api';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

const COLOURS = [
  { status: 'RED', badge: 'danger', label: 'Not cleared' },
  { status: 'AMBER', badge: 'warning', label: 'Close to the limit' },
  { status: 'GREEN', badge: 'success', label: 'Within the limit' },
] as const;

export function SafetyOfficerDashboardPage() {
  const [people, setPeople] = useState<RadiationSummaryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    radiationService
      .getExposureSummary()
      .then(setPeople)
      .catch((err) => setError(extractApiError(err).message));
  }, []);

  return (
    <div className="sc-stack">
      <PageHeader
        title="Safety Officer Dashboard"
        subtitle={ROLE_METADATA.SAFETY_OFFICER.description}
      />

      <DashboardProfileSummary />

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="sc-grid-3">
        {COLOURS.map(({ status, badge, label }) => (
          <Card key={status} title={label}>
            <Badge variant={badge}>{status}</Badge>
            <h2>{people.filter((p) => p.status === status).length}</h2>
          </Card>
        ))}
      </div>

      <div className="sc-row">
        <Link to={ROUTES.SAFETY_OFFICER.RADIATION}>
          <Button>Add a reading</Button>
        </Link>
        <Link to={ROUTES.SAFETY_OFFICER.EXPOSURE_SUMMARY}>
          <Button variant="secondary">View exposure summary</Button>
        </Link>
      </div>
    </div>
  );
}