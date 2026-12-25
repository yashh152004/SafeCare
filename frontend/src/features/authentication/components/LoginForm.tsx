import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/common';
import { Alert } from '@/components/feedback';
import { FormField, Input } from '@/components/forms';
import { ROLE_HOME_ROUTE, ROUTES } from '@/constants';
import { useAuth } from '@/hooks';
import { extractApiError } from '@/services/api';
import type { FieldValidationErrors } from '../types/auth.types';
import { PasswordInput } from './PasswordInput';
import './auth.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface LoginLocationState {
  registrationSuccess?: string;
  registeredEmail?: string;
}

export function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as LoginLocationState | null) ?? {};

  const [email, setEmail] = useState(locationState.registeredEmail ?? '');
  const [password, setPassword] = useState('');
  const [registrationNotice] = useState<string | null>(
    locationState.registrationSuccess ?? null
  );
  const [fieldErrors, setFieldErrors] = useState<FieldValidationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<{
    variant: 'warning' | 'danger';
    title: string;
    message: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEmailValid = EMAIL_PATTERN.test(email.trim());

  const validate = (): boolean => {
    const errors: FieldValidationErrors = {};
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!isEmailValid) {
      errors.email = 'Enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setStatusNotice(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const authenticatedUser = await login({ email, password });
      navigate(ROLE_HOME_ROUTE[authenticatedUser.role], { replace: true });
    } catch (err) {
      const apiError = extractApiError(err);

      if (apiError.code === 'ACCOUNT_PENDING_APPROVAL') {
        navigate(ROUTES.PENDING_APPROVAL, {
          state: {
            message: apiError.message,
            status: 'PENDING_APPROVAL',
            fromLogin: true,
          },
        });
        return;
      }

      if (apiError.code === 'ACCOUNT_REJECTED') {
        setStatusNotice({
          variant: 'danger',
          title: 'Account Rejected',
          message: apiError.message,
        });
        return;
      }

      if (apiError.code === 'ACCOUNT_SUSPENDED') {
        setStatusNotice({
          variant: 'warning',
          title: 'Account Suspended',
          message: apiError.message,
        });
        return;
      }

      if (apiError.fieldErrors) {
        setFieldErrors(apiError.fieldErrors);
      }
      setFormError(apiError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="sc-stack" noValidate>
      {registrationNotice && !formError && !statusNotice && (
        <Alert variant="success" title="Account ready">
          {registrationNotice}
        </Alert>
      )}

      {formError && (
        <Alert variant="danger" title="Could not log in">
          {formError}
        </Alert>
      )}

      {statusNotice && (
        <Alert variant={statusNotice.variant} title={statusNotice.title}>
          {statusNotice.message}
        </Alert>
      )}

      <FormField id="login-email" label="Email" required error={fieldErrors.email}>
        <div className="sc-input-status-wrap">
          <Input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            placeholder="name@hospital.org"
            autoComplete="email"
            disabled={isSubmitting}
          />
          {isEmailValid && <span className="sc-input-valid-mark" aria-hidden="true">✓</span>}
        </div>
      </FormField>

      <FormField id="login-password" label="Password" required error={fieldErrors.password}>
        <PasswordInput
          id="login-password"
          name="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={isSubmitting}
        />
      </FormField>

      <Button type="submit" variant="primary" size="lg" fullWidth disabled={isSubmitting}>
        {isSubmitting ? 'Signing in...' : 'Log in'}
      </Button>
    </form>
  );
}
