import { Link, useLocation } from 'react-router-dom';
import { Badge, Card } from '@/components/common';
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
          <Link to={ROUTES.REGISTER} className="sc-btn sc-btn--secondary sc-btn--sm">Back to Registration</Link>
          <Link to={ROUTES.LOGIN} className="sc-btn sc-btn--primary sc-btn--sm">Go to Sign In</Link>
        </div>
      }
    >
      <div className="sc-stack">
        <Alert variant="info" title="Awaiting Verification">
          {message}
        </Alert>

        <div className="sc-stack-sm">
          <strong style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-navy-900)' }}>
            Step 2 of 3: administrators are reviewing
          </strong>
          <ol className="sc-pending-steps">
            <li>Done: your details were sent.</li>
            <li>Now: three administrators review them.</li>
            <li>Next: after all three approve, you can log in.</li>
          </ol>
        </div>
      </div>
    </Card>
  );
}
