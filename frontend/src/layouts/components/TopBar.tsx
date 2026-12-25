import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge, BellIcon, Button, LogoutIcon, MenuIcon } from '@/components/common';
import { ROLE_METADATA, ROLE_PROFILE_ROUTE, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';

export interface TopBarProps {
  pageTitle: string;
  onOpenSidebar: () => void;
}

/**
 * Reusable Dashboard TopBar containing mobile drawer trigger, current page context,
 * notification placeholder, authenticated user profile menu, and logout action.
 */
export function TopBar({ pageTitle, onOpenSidebar }: TopBarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState<'notifications' | 'profile' | null>(null);

  if (!user) {
    return null;
  }

  const roleMeta = ROLE_METADATA[user.role];
  const profilePath = ROLE_PROFILE_ROUTE[user.role];
  const initials =
    user.fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || roleMeta.shortLabel.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    setOpenMenu(null);
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <header className="sc-topbar">
      <div className="sc-topbar__left">
        <button
          type="button"
          className="sc-topbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <MenuIcon size={18} />
        </button>
        <span className="sc-topbar__title">{pageTitle}</span>
      </div>

      <div className="sc-topbar__actions">
        <button
          type="button"
          className="sc-icon-btn"
          aria-label="Notifications placeholder"
          aria-expanded={openMenu === 'notifications'}
          onClick={() =>
            setOpenMenu((prev) => (prev === 'notifications' ? null : 'notifications'))
          }
        >
          <BellIcon size={18} />
        </button>

        <button
          type="button"
          className="sc-profile-trigger"
          aria-expanded={openMenu === 'profile'}
          onClick={() => setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))}
        >
          <span className="sc-avatar">{initials}</span>
          <span>{user.fullName}</span>
        </button>

        <Button variant="secondary" size="sm" onClick={handleLogout}>
          <LogoutIcon size={15} />
          <span>Logout</span>
        </Button>

        {openMenu === 'notifications' && (
          <div className="sc-dropdown" role="region" aria-label="Notifications">
            <div className="sc-dropdown__header">
              <strong>Notifications</strong>
            </div>
            <div className="sc-dropdown__body">
              <p>
                Notification feed placeholder. Approval updates, connection notices, and security
                alerts will be connected in Phases 2–6.
              </p>
            </div>
          </div>
        )}

        {openMenu === 'profile' && (
          <div className="sc-dropdown" role="region" aria-label="User Profile Menu">
            <div className="sc-dropdown__header">
              <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>
                {user.fullName}
              </div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                {user.email}
              </div>
              <div style={{ marginTop: 'var(--space-2)' }} className="sc-row">
                <Badge variant="info">{roleMeta.label}</Badge>
                <Badge variant="success">{user.accountStatus}</Badge>
              </div>
            </div>

            <div className="sc-dropdown__footer">
              <Link to={profilePath} onClick={() => setOpenMenu(null)}>
                <Button variant="subtle" size="sm" fullWidth>
                  View &amp; Edit Profile
                </Button>
              </Link>
              <Button variant="secondary" size="sm" fullWidth onClick={handleLogout}>
                <LogoutIcon size={14} />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
