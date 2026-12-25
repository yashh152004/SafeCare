import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_USER_ROLES, ROLE_METADATA, ROUTES } from '@/constants';
import { apiClient } from '@/services/api';
import type { UserRole } from '@/types';
import { classNames } from '@/utils';
import { LoginForm } from '../components/LoginForm';
import '../components/auth.css';

type ServerHealth = 'checking' | 'online' | 'offline';

export function LoginPage() {
  const [serverHealth, setServerHealth] = useState<ServerHealth>('checking');
  const [selectedRoleGuide, setSelectedRoleGuide] = useState<UserRole>('DOCTOR');

  useEffect(() => {
    let active = true;
    apiClient
      .get('/auth/me')
      .then(() => {
        if (active) setServerHealth('online');
      })
      .catch((err) => {
        if (!active) return;
        // Receiving an HTTP response (e.g., 401 Unauthorized) confirms the backend is live and reachable
        if (err && typeof err === 'object' && 'response' in err && err.response) {
          setServerHealth('online');
        } else {
          setServerHealth('offline');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const guideMeta = ROLE_METADATA[selectedRoleGuide];

  return (
    <div>
      <div className="sc-auth-heading">
        <div className="sc-row-between">
          <div>
            <h1 className="sc-auth-heading__title">Log in to SafeCare Space</h1>
            <p className="sc-auth-heading__subtitle">
              Enter your verified email and password to open your role workspace.
            </p>
          </div>
          <div className="sc-status-pill" role="status" aria-live="polite">
            <span
              className={classNames(
                'sc-status-dot',
                serverHealth === 'online' && 'sc-status-dot--online',
                serverHealth === 'offline' && 'sc-status-dot--offline'
              )}
            />
            <span>
              {serverHealth === 'checking'
                ? 'Checking server...'
                : serverHealth === 'online'
                  ? 'Server connected'
                  : 'Server offline'}
            </span>
          </div>
        </div>
      </div>

      <div className="sc-auth-split">
        <section className="sc-auth-panel">
          <h2 className="sc-auth-section-heading">Account credentials</h2>
          <LoginForm />
        </section>

        <aside className="sc-auth-panel sc-auth-panel--sticky" aria-label="Role access guide">
          <h2 className="sc-auth-section-heading">What opens after login</h2>
          <p
            style={{
              fontSize: 'var(--font-size-xs)',
              color: 'var(--color-text-secondary)',
              marginBottom: 'var(--space-3)',
            }}
          >
            Select a role below to preview its access scope inside SafeCare Space:
          </p>

          <div className="sc-role-pills" role="tablist" aria-label="Role workspace preview">
            {ALL_USER_ROLES.map((role) => (
              <button
                key={role}
                type="button"
                role="tab"
                aria-selected={selectedRoleGuide === role}
                onClick={() => setSelectedRoleGuide(role)}
                className={classNames(
                  'sc-role-pill',
                  selectedRoleGuide === role && 'sc-role-pill--active'
                )}
              >
                {ROLE_METADATA[role].shortLabel}
              </button>
            ))}
          </div>

          <div className="sc-workspace-guide" role="tabpanel">
            <div className="sc-workspace-guide__title">{guideMeta.label} workspace</div>
            <p className="sc-workspace-guide__desc">{guideMeta.description}</p>
          </div>

          <p className="sc-steps-note">
            New to SafeCare Space?{' '}
            <Link to={ROUTES.REGISTER} className="sc-auth__switch-link">
              Create your account
            </Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
