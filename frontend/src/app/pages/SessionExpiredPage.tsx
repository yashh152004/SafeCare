import { Link } from 'react-router-dom';
import { Badge, Card } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks';

export function SessionExpiredPage() {
  const { clearSessionExpired } = useAuth();

  return (
    <div style={{ maxWidth: 580, margin: 'var(--space-8) auto' }}>
      <Card
        title="Session Expired"
        subtitle="Your secure session has ended and you have been signed out."
        headerAction={<Badge variant="warning">Session Timeout</Badge>}
      >
        <div className="sc-stack">
          <Alert variant="warning" title="Please Sign In Again">
            For your security, SafeCare Space sessions expire automatically. Sign in again to
            continue.
          </Alert>
          <div className="sc-row">
            <Link to={ROUTES.LOGIN} className="sc-btn sc-btn--primary" onClick={clearSessionExpired}>Sign In Again</Link>
            <Link to={ROUTES.REGISTER} className="sc-btn sc-btn--secondary" onClick={clearSessionExpired}>Register</Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
