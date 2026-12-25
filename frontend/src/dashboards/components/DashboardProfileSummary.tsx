import { Link } from 'react-router-dom';
import { Badge, Button, Card } from '@/components/common';
import { ROLE_METADATA, ROLE_PROFILE_ROUTE } from '@/constants';
import { useAuth } from '@/hooks';

/**
 * Reusable authenticated account summary banner rendered across all six role dashboards.
 * Always reads identity from AuthContext—never displays hardcoded user details or fake metrics.
 */
export function DashboardProfileSummary() {
  const { user } = useAuth();
  if (!user) {
    return null;
  }

  const roleMeta = ROLE_METADATA[user.role];

  return (
    <Card
      title="Authenticated Account"
      subtitle="Verified session context loaded from the backend"
      headerAction={
        <Link to={ROLE_PROFILE_ROUTE[user.role]}>
          <Button variant="secondary" size="sm">
            Manage Profile
          </Button>
        </Link>
      }
    >
      <div className="sc-grid-3">
        <div>
          <div className="sc-field__hint">Full Name</div>
          <div style={{ fontWeight: 600, marginTop: 4 }}>{user.fullName}</div>
        </div>
        <div>
          <div className="sc-field__hint">Email</div>
          <div style={{ fontWeight: 600, marginTop: 4 }}>{user.email}</div>
        </div>
        <div>
          <div className="sc-field__hint">Role &amp; Status</div>
          <div className="sc-row" style={{ marginTop: 6 }}>
            <Badge variant="info">{roleMeta.label}</Badge>
            <Badge variant="success">{user.accountStatus}</Badge>
          </div>
        </div>
      </div>
    </Card>
  );
}
