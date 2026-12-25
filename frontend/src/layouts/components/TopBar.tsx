import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, BellIcon, Button, LogoutIcon, MenuIcon } from '@/components/common';
import { ALL_USER_ROLES, ROLE_HOME_ROUTE, ROLE_METADATA, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import type { UserRole } from '@/types';
import { isDevRolePreviewEnabled } from '@/utils';

export interface TopBarProps {
  pageTitle: string;
  onOpenSidebar: () => void;
}

/**
 * Reusable Dashboard TopBar containing mobile drawer trigger, page context,
 * notification placeholder, user profile menu, and logout action placeholder.
 */
export function TopBar({ pageTitle, onOpenSidebar }: TopBarProps) {
  const { user, logout, isDevPreviewSession, enterDevPreviewRole } = useAuth();
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState<'notifications' | 'profile' | null>(null);

  if (!user) {
    return null;
  }

  const roleMeta = ROLE_METADATA[user.role];
  const initials = roleMeta.shortLabel.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    setOpenMenu(null);
    await logout();
    navigate(ROUTES.LOGIN);
  };

  const handleSwitchPreviewRole = (nextRole: UserRole) => {
    enterDevPreviewRole(nextRole);
    setOpenMenu(null);
    navigate(ROLE_HOME_ROUTE[nextRole]);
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
        {/* Notification Placeholder */}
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

        {/* User Profile Menu Placeholder */}
        <button
          type="button"
          className="sc-profile-trigger"
          aria-expanded={openMenu === 'profile'}
          onClick={() => setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))}
        >
          <span className="sc-avatar">{initials}</span>
          <span>{roleMeta.label}</span>
        </button>

        {/* Logout Action Placeholder */}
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
              <div style={{ marginTop: 'var(--space-2)' }}>
                <Badge variant="info">{roleMeta.label}</Badge>
              </div>
            </div>

            {isDevPreviewSession && isDevRolePreviewEnabled() && (
              <div className="sc-dropdown__body">
                <div
                  style={{
                    fontSize: 'var(--font-size-xs)',
                    fontWeight: 600,
                    marginBottom: 'var(--space-2)',
                    color: 'var(--color-navy-900)',
                  }}
                >
                  Dev Preview: Switch Role
                </div>
                <div className="sc-row" style={{ gap: 'var(--space-1)' }}>
                  {ALL_USER_ROLES.map((r) => (
                    <Button
                      key={r}
                      size="sm"
                      variant={r === user.role ? 'primary' : 'secondary'}
                      onClick={() => handleSwitchPreviewRole(r)}
                    >
                      {ROLE_METADATA[r].shortLabel}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="sc-dropdown__footer">
              <Button variant="secondary" size="sm" fullWidth onClick={handleLogout}>
                <LogoutIcon size={14} />
                <span>Sign out (Placeholder)</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
