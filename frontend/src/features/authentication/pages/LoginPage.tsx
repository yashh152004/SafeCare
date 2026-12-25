import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card } from '@/components/common';
import { Alert } from '@/components/feedback';
import { FormField, Input } from '@/components/forms';
import { ROUTES } from '@/constants';
import { DevRolePreviewPanel } from '../components/DevRolePreviewPanel';
import { useAuthPlaceholderNotice } from '../hooks/useAuthPlaceholderNotice';

/**
 * Login Page Structural Placeholder (Phase 1).
 * TODO(Phase 1): Implement real form validation, POST /auth/login call,
 * pending-approval messaging, JWT storage, and role-based post-login redirect.
 */
export function LoginPage() {
  const { notice, showNotConnectedNotice } = useAuthPlaceholderNotice();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    showNotConnectedNotice('Sign in');
  };

  return (
    <div>
      <Card
        title="Sign in to SafeCare Space"
        subtitle="Access is granted only to active accounts approved by all three administrators."
        headerAction={<Badge variant="info">Phase 1 Placeholder</Badge>}
        footer={
          <div className="sc-row-between" style={{ fontSize: 'var(--font-size-sm)' }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>Need an account?</span>
            <Link to={ROUTES.REGISTER} style={{ fontWeight: 600 }}>
              Submit Registration Request
            </Link>
          </div>
        }
      >
        <form onSubmit={handleSubmit} className="sc-stack">
          {notice && (
            <Alert variant="info" title="Authentication Not Connected">
              {notice}
            </Alert>
          )}

          <FormField id="login-email" label="Email Address" required>
            <Input
              id="login-email"
              type="email"
              placeholder="name@hospital.example"
              autoComplete="email"
            />
          </FormField>

          <FormField id="login-password" label="Password" required>
            <Input
              id="login-password"
              type="password"
              placeholder="Enter password"
              autoComplete="current-password"
            />
          </FormField>

          <Button type="submit" variant="primary" fullWidth>
            Sign In (Placeholder)
          </Button>
        </form>
      </Card>

      <DevRolePreviewPanel />
    </div>
  );
}
