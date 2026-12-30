import { Link } from 'react-router-dom';
import { ROLE_METADATA, ROLE_PROFILE_ROUTE } from '@/constants';
import { useAuth } from '@/hooks';

/** A slim line showing who is signed in. It stays quiet so the page's work comes first. */
export function DashboardProfileSummary() {
  const { user } = useAuth();
  if (!user) {
    return null;
  }

  return (
    <div className="sc-row-between">
      <p className="sc-field__hint">
        Signed in as <strong>{user.fullName}</strong> ({ROLE_METADATA[user.role].label}),{' '}
        {user.email}
      </p>
      <Link to={ROLE_PROFILE_ROUTE[user.role]} className="sc-btn sc-btn--secondary sc-btn--sm">
        Manage Profile
      </Link>
    </div>
  );
}
