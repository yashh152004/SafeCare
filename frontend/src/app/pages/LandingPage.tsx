import { Link } from 'react-router-dom';
import { Badge, Button, Card } from '@/components/common';
import { ALL_USER_ROLES, ROLE_METADATA, ROUTES } from '@/constants';
import { DevRolePreviewPanel } from '@/features/authentication';

const PLATFORM_PILLARS = [
  {
    title: 'Three-Level Admin Approval',
    phase: 'Phase 2',
    description:
      'Every new account requires independent approval from Admin 1, Admin 2, and Admin 3 before activation.',
  },
  {
    title: 'Patient–Doctor & Nurse Relationships',
    phase: 'Phase 3',
    description:
      'Patients request approved doctors, doctors accept or reject connections, and each patient may be assigned one nurse.',
  },
  {
    title: 'Protected Medical Records',
    phase: 'Phase 4',
    description:
      'Role-based and relationship-based medical record access with time-limited restricted-record approvals validated on every backend request.',
  },
  {
    title: 'Radiation Safety Tracking',
    phase: 'Phase 5',
    description:
      'Dynamic exposure calculations for hospital staff (12-month window) and astronauts (career total) with demonstration GREEN, AMBER, and RED status.',
  },
  {
    title: 'Certificate Consistency Check',
    phase: 'Phase 6',
    description:
      'Browser-based Tesseract.js OCR extraction and regex masking to assist administrators during doctor registration review.',
  },
  {
    title: 'Activity History & Security Alerts',
    phase: 'Phase 6',
    description:
      'Append-only platform activity log with rule-based failed-login and unusual record-access alerts.',
  },
];

/**
 * Public Landing Page Placeholder (Phase 1).
 */
export function LandingPage() {
  return (
    <div className="sc-stack">
      <section className="sc-card">
        <div className="sc-card__body sc-stack">
          <div className="sc-row">
            <Badge variant="info">Phase 1 Foundation</Badge>
            <Badge variant="neutral">Healthcare &amp; Radiation Safety</Badge>
          </div>

          <h1 style={{ fontSize: 'var(--font-size-3xl)', color: 'var(--color-navy-900)' }}>
            SafeCare Space
          </h1>

          <p
            style={{
              fontSize: 'var(--font-size-md)',
              color: 'var(--color-text-secondary)',
              maxWidth: '72ch',
              lineHeight: 'var(--line-height-relaxed)',
            }}
          >
            A centralised healthcare and occupational radiation safety platform uniting three-admin
            user approval, patient–doctor care relationships, protected medical records, dynamic
            radiation exposure monitoring, certificate consistency assistance, and append-only
            activity auditing.
          </p>

          <div className="sc-row">
            <Link to={ROUTES.LOGIN}>
              <Button variant="primary" size="lg">
                Sign In
              </Button>
            </Link>
            <Link to={ROUTES.REGISTER}>
              <Button variant="secondary" size="lg">
                Register Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="sc-stack-sm">
        <h2 style={{ fontSize: 'var(--font-size-xl)', color: 'var(--color-navy-900)' }}>
          Planned Platform Modules
        </h2>
        <div className="sc-grid-3">
          {PLATFORM_PILLARS.map((pillar) => (
            <Card
              key={pillar.title}
              title={pillar.title}
              headerAction={<Badge variant="neutral">{pillar.phase}</Badge>}
            >
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                {pillar.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section className="sc-stack-sm">
        <h2 style={{ fontSize: 'var(--font-size-xl)', color: 'var(--color-navy-900)' }}>
          Supported Roles
        </h2>
        <div className="sc-grid-3">
          {ALL_USER_ROLES.map((role) => {
            const meta = ROLE_METADATA[role];
            return (
              <Card key={role} title={meta.label}>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                  {meta.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <DevRolePreviewPanel />
    </div>
  );
}
