import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROLE_METADATA, ROUTES } from '@/constants';
import {
  radiationService,
  StatusBadge,
  STATUS_ORDER,
  type RadiationSummaryItem,
} from '@/features/radiation-safety';
import type { RadiationStatus } from '@/types';
import { extractApiError } from '@/services/api';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function SafetyOfficerDashboardPage() {
  const [people, setPeople] = useState<RadiationSummaryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<RadiationStatus | null>(null);

  useEffect(() => {
    radiationService
      .getExposureSummary()
      .then(setPeople)
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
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
        {STATUS_ORDER.map((status) => (
          <Card key={status}>
            <div className="sc-stat">
              <StatusBadge status={status} />
              <span className="sc-stat__value">
                {loading || error ? '–' : people.filter((p) => p.status === status).length}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={loading || !!error}
                onClick={() => setOpen(status)}
              >
                Show names
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {open && (
        <Card title={`${open} list`}>
          {people.some((p) => p.status === open) ? (
            <ul>
              {people
                .filter((p) => p.status === open)
                .map((p) => (
                  <li key={p.personId}>
                    {p.personName}: {p.totalMsv} mSv
                  </li>
                ))}
            </ul>
          ) : (
            <p>Nobody is in this colour.</p>
          )}
        </Card>
      )}

      <div className="sc-row">
        <Link to={ROUTES.SAFETY_OFFICER.RADIATION} className="sc-btn sc-btn--primary">Add a reading</Link>
        <Link to={ROUTES.SAFETY_OFFICER.EXPOSURE_SUMMARY} className="sc-btn sc-btn--secondary">View exposure summary</Link>
      </div>
    </div>
  );
}
