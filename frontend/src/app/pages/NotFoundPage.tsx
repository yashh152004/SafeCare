import { Link } from 'react-router-dom';
import { Button, Card } from '@/components/common';
import { ROUTES } from '@/constants';

export function NotFoundPage() {
  return (
    <div style={{ maxWidth: 560, margin: 'var(--space-8) auto' }}>
      <Card
        title="Page Not Found"
        subtitle="The requested route does not exist in SafeCare Space."
      >
        <div className="sc-row">
          <Link to={ROUTES.HOME}>
            <Button variant="primary">Return Home</Button>
          </Link>
          <Link to={ROUTES.LOGIN}>
            <Button variant="secondary">Sign In</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
