import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card } from '@/components/common';
import { Alert } from '@/components/feedback';
import { FormField, Input, Select } from '@/components/forms';
import { ALL_USER_ROLES, ROLE_METADATA, ROUTES } from '@/constants';
import type { UserRole } from '@/types';
import { useAuthPlaceholderNotice } from '../hooks/useAuthPlaceholderNotice';

const ROLE_OPTIONS = ALL_USER_ROLES.map((role) => ({
  value: role,
  label: ROLE_METADATA[role].label,
}));

/**
 * Registration Page Structural Placeholder (Phase 1).
 * TODO(Phase 1): Implement validation, password confirmation, doctor certificate JPG/PNG upload,
 * and POST /auth/register integration triggering the three-admin approval workflow.
 */
export function RegisterPage() {
  const [selectedRole, setSelectedRole] = useState<UserRole>('PATIENT');
  const { notice, showNotConnectedNotice } = useAuthPlaceholderNotice();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    showNotConnectedNotice('Registration submission');
  };

  return (
    <Card
      title="Create a SafeCare Space Account"
      subtitle="New registrations enter a three-administrator approval workflow before activation."
      headerAction={<Badge variant="info">Phase 1 Placeholder</Badge>}
      footer={
        <div className="sc-row-between" style={{ fontSize: 'var(--font-size-sm)' }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>Already registered?</span>
          <Link to={ROUTES.LOGIN} style={{ fontWeight: 600 }}>
            Return to Sign In
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="sc-stack">
        {notice && (
          <Alert variant="info" title="Registration Not Connected">
            {notice}
          </Alert>
        )}

        <FormField id="register-name" label="Full Name" required>
          <Input id="register-name" type="text" placeholder="Enter full name (fictional in demo)" />
        </FormField>

        <FormField id="register-email" label="Email Address" required>
          <Input id="register-email" type="email" placeholder="name@hospital.example" />
        </FormField>

        <FormField id="register-role" label="Account Role" required>
          <Select
            id="register-role"
            value={selectedRole}
            options={ROLE_OPTIONS}
            onChange={(e) => setSelectedRole(e.target.value as UserRole)}
          />
        </FormField>

        {selectedRole === 'DOCTOR' && (
          <div className="sc-stack-sm">
            <FormField
              id="register-licence"
              label="Medical Licence Number"
              required
              hint="Compared against uploaded certificate text during Phase 6 admin review."
            >
              <Input id="register-licence" type="text" placeholder="Placeholder licence reference" />
            </FormField>

            <FormField
              id="register-certificate"
              label="Professional Certificate (JPG / PNG)"
              hint="Placeholder upload field — file storage will be connected in Phase 1 & Phase 6."
            >
              <Input id="register-certificate" type="file" accept=".jpg,.jpeg,.png" />
            </FormField>
          </div>
        )}

        <FormField id="register-password" label="Password" required>
          <Input id="register-password" type="password" placeholder="Create password" />
        </FormField>

        <Button type="submit" variant="primary" fullWidth>
          Submit for Three-Admin Approval (Placeholder)
        </Button>
      </form>
    </Card>
  );
}
