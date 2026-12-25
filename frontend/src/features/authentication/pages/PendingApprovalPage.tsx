import { Link, useLocation } from 'react-router-dom';
import { Badge, Button, Card } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROUTES } from '@/constants';
import '../components/auth.css';

interface PendingApprovalLocationState {
  message?: string;
  status?: string;
  fromLogin?: boolean;
}

export function PendingApprovalPage() {
  const location = useLocation();
  const state = (location.state as PendingApprovalLocationState | null) ?? {};

  const message =
    state.message ||
    'Registration successful. Your account is awaiting administrator approval.';

  return (
    <Card
      className="sc-pending-card"
      title={state.fromLogin ? 'Account Pending Approval' : 'Registration Submitted'}
      subtitle="Your account cannot sign in until all three independent administrators approve it."
      headerAction={<Badge variant="warning">PENDING APPROVAL</Badge>}
      footer={
        <div className="sc-row-between">
          <Link to={ROUTES.HOME}>
            <Button variant="secondary" size="sm">
              Back to Overview
            </Button>
          </Link>
          <Link to={ROUTES.LOGIN}>
            <Button variant="primary" size="sm">
              Go to Sign In
            </Button>
          </Link>
        </div>
      }
    >
      <div className="sc-stack">
        <Alert variant="info" title="Current Account Status: PENDING_APPROVAL">
          {message}
        </Alert>

        <div className="sc-stack-sm">
          <strong style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-navy-900)' }}>
            What happens next
          </strong>
          <ol className="sc-pending-steps">
            <li>Your registration details have been saved securely with pending status.</li>
            <li>
              Three independent SafeCare Space administrators will review your application in Phase
              2.
            </li>
            <li>
              Once all three approvals are recorded, your account status becomes{' '}
              <code>ACTIVE</code> and you will be able to sign in.
            </li>
          </ol>
        </div>
      </div>
    </Card>
  );
}
