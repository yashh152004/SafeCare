import { Link } from 'react-router-dom';
import { Badge, Button, Card } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks';

/**
 * Public page shown when an authenticated user's JWT session expires or is invalidated.
 */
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
            For your security, SafeCare Space authentication tokens expire automatically. Sign in
            again to continue accessing your role workspace.
          </Alert>
          <div className="sc-row">
            <Link to={ROUTES.LOGIN} onClick={clearSessionExpired}>
              <Button variant="primary">Sign In Again</Button>
            </Link>
            <Link to={ROUTES.HOME} onClick={clearSessionExpired}>
              <Button variant="secondary">Return to Overview</Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
