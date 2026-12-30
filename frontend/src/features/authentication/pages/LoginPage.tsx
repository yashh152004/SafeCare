import { useEffect, useState } from 'react';
import { Alert } from '@/components/feedback';
import { apiClient } from '@/services/api';
import { LoginForm } from '../components/LoginForm';
import '../components/auth.css';

export function LoginPage() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let active = true;
    // Any HTTP reply (even 401) means the server is awake. Speak up only when it is not.
    apiClient.get('/auth/me').catch((err) => {
      if (active && !err?.response) setOffline(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="sc-auth-narrow sc-stack">
      <div>
        <h1 className="sc-auth-heading__title">Log in to SafeCare Space</h1>
        <p className="sc-auth-heading__subtitle">Use your registered email and password.</p>
      </div>

      {offline && (
        <Alert variant="warning" title="We can't reach the server">
          It may be starting up. Wait about a minute, then try again.
        </Alert>
      )}

      <section className="sc-auth-panel">
        <LoginForm />
      </section>
    </div>
  );
}
