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
      subtitle="Your account requires review by three authorised administrators before sign-in is enabled."
      headerAction={<Badge variant="warning">Pending Approval</Badge>}
      footer={
        <div className="sc-row-between">
          <Link to={ROUTES.REGISTER}>
            <Button variant="secondary" size="sm">
              Back to Registration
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
        <Alert variant="info" title="Awaiting Verification">
          {message}
        </Alert>

        <div className="sc-stack-sm">
          <strong style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-navy-900)' }}>
            Next steps
          </strong>
          <ol className="sc-pending-steps">
            <li>Your registration details have been submitted securely.</li>
            <li>Three independent SafeCare Space administrators will review your application.</li>
            <li>
              Once approved by all three administrators, you will be able to sign in with your
              registered email and password.
            </li>
          </ol>
        </div>
      </div>
    </Card>
  );
}
