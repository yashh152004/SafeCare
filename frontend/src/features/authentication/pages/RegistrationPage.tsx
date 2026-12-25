import { Link } from 'react-router-dom';
import { Card } from '@/components/common';
import { ROUTES } from '@/constants';
import { RegistrationForm } from '../components/RegistrationForm';

export function RegistrationPage() {
  return (
    <Card
      title="Create a SafeCare Space Account"
      subtitle="Select your role and submit your details for three-administrator approval."
      footer={
        <div className="sc-row-between" style={{ fontSize: 'var(--font-size-sm)' }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>Already have an active account?</span>
          <Link to={ROUTES.LOGIN} style={{ fontWeight: 600 }}>
            Sign In
          </Link>
        </div>
      }
    >
      <RegistrationForm />
    </Card>
  );
}
