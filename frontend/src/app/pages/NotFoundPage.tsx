import { Link } from 'react-router-dom';
import { Card } from '@/components/common';
import { ROUTES } from '@/constants';

export function NotFoundPage() {
  return (
    <div style={{ maxWidth: 560, margin: 'var(--space-8) auto' }}>
      <Card
        title="Page Not Found"
        subtitle="The page you requested could not be found."
      >
        <div className="sc-row">
          <Link to={ROUTES.REGISTER} className="sc-btn sc-btn--primary">Go to Registration</Link>
          <Link to={ROUTES.LOGIN} className="sc-btn sc-btn--secondary">Sign In</Link>
        </div>
      </Card>
    </div>
  );
}
