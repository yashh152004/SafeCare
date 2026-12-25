import { Link } from 'react-router-dom';
import { Card } from '@/components/common';
import { ROUTES } from '@/constants';
import { LoginForm } from '../components/LoginForm';

export function LoginPage() {
  return (
    <Card
      title="Sign in to SafeCare Space"
      subtitle="Only accounts approved by all three authorised administrators can sign in."
      footer={
        <div className="sc-row-between" style={{ fontSize: 'var(--font-size-sm)' }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>New to SafeCare Space?</span>
          <Link to={ROUTES.REGISTER} style={{ fontWeight: 600 }}>
            Create an Account
          </Link>
        </div>
      }
    >
      <LoginForm />
    </Card>
  );
}
