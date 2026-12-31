import { Link } from 'react-router-dom';
import { Card } from '@/components/common';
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
              <Link to={ROLE_HOME_ROUTE[user.role]} className="sc-btn sc-btn--primary">Return to My Dashboard</Link>
            ) : (
              <Link to={ROUTES.LOGIN} className="sc-btn sc-btn--primary">Go to Sign In</Link>
            )}
            <Link to={ROUTES.REGISTER} className="sc-btn sc-btn--secondary">Registration</Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
