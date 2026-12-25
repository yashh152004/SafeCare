import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common';
import { ALL_USER_ROLES, ROLE_HOME_ROUTE, ROLE_METADATA } from '@/constants';
import { useAuth } from '@/hooks';
import type { UserRole } from '@/types';
import { isDevRolePreviewEnabled } from '@/utils';

/**
 * Development-only role layout preview helper for Phase 1 setup.
 * Allows team members to navigate directly to their assigned role dashboard
 * before JWT login is implemented.
 *
 * TODO(Phase 1): Remove this component once real backend login is enabled.
 */
export function DevRolePreviewPanel() {
  const { enterDevPreviewRole } = useAuth();
  const navigate = useNavigate();

  if (!isDevRolePreviewEnabled()) {
    return null;
  }

  const handlePreview = (role: UserRole) => {
    enterDevPreviewRole(role);
    navigate(ROLE_HOME_ROUTE[role]);
  };

  return (
    <div className="sc-placeholder-box" style={{ marginTop: 'var(--space-5)' }}>
      <div className="sc-placeholder-box__title">Development Layout Preview (Phase 1 Only)</div>
      <p className="sc-placeholder-box__description">
        No authentication backend is connected yet. Select a role below to preview its reusable
        dashboard shell and placeholder routes during module development.
      </p>
      <div className="sc-row">
        {ALL_USER_ROLES.map((role) => (
          <Button key={role} variant="secondary" size="sm" onClick={() => handlePreview(role)}>
            {ROLE_METADATA[role].label}
          </Button>
        ))}
      </div>
    </div>
  );
}
