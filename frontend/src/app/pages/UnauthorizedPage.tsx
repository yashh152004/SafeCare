import { Link } from 'react-router-dom';
import { Button, Card } from '@/components/common';
import { Alert } from '@/components/feedback';
import { isValidUserRole, ROLE_HOME_ROUTE, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';

export function UnauthorizedPage() {
  const { user } = useAuth();
  const canReturnToDashboard =
    user && user.accountStatus === 'ACTIVE' && isValidUserRole(user.role);

  return (
    <div style={{ maxWidth: 620, margin: 'var(--space-8) auto' }}>
      <Card
        title="Access Restricted"
        subtitle="Your account does not have permission to open the requested page."
      >
        <div className="sc-stack">
          <Alert variant="warning" title="Authorisation Required">
            You can only access sections permitted for your assigned SafeCare Space role.
          </Alert>
          <div className="sc-row">
            {canReturnToDashboard ? (
              <Link to={ROLE_HOME_ROUTE[user.role]}>
                <Button variant="primary">Return to My Dashboard</Button>
              </Link>
            ) : (
              <Link to={ROUTES.LOGIN}>
                <Button variant="primary">Go to Sign In</Button>
              </Link>
            )}
            <Link to={ROUTES.REGISTER}>
              <Button variant="secondary">Registration</Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
