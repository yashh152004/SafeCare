import { Link } from 'react-router-dom';
import { Button, Card } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROLE_HOME_ROUTE, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';

export function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <div style={{ maxWidth: 620, margin: 'var(--space-8) auto' }}>
      <Card
        title="Access Restricted"
        subtitle="Your current role is not permitted to open the requested page."
      >
        <div className="sc-stack">
          <Alert variant="warning" title="Role-Based Access Notice">
            Navigation to another role&apos;s workspace is blocked by the route configuration. All
            protected API endpoints are also independently authorised on the backend.
          </Alert>
          <div className="sc-row">
            {user ? (
              <Link to={ROLE_HOME_ROUTE[user.role]}>
                <Button variant="primary">Return to My Dashboard</Button>
              </Link>
            ) : (
              <Link to={ROUTES.LOGIN}>
                <Button variant="primary">Go to Sign In</Button>
              </Link>
            )}
            <Link to={ROUTES.HOME}>
              <Button variant="secondary">Back to Overview</Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
