import { useCallback, useState } from 'react';
import { ROLE_METADATA } from '@/constants';
import { classNames } from '@/utils';
import { RegistrationForm, type RegistrationLiveDraft } from '../components/RegistrationForm';
import '../components/auth.css';

const INITIAL_DRAFT: RegistrationLiveDraft = {
  role: 'DOCTOR',
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  registrationNumber: '',
  specialisation: '',
  qualification: '',
  organisation: '',
  certificateName: null,
  certificatePreviewUrl: null,
  checks: {
    identityReady: false,
    passwordReady: false,
    roleDetailsReady: false,
    certificateReady: false,
  },
};

export function RegistrationPage() {
  const [draft, setDraft] = useState<RegistrationLiveDraft>(INITIAL_DRAFT);

  const handleDraftChange = useCallback((next: RegistrationLiveDraft) => {
    setDraft(next);
  }, []);

  const roleMeta = ROLE_METADATA[draft.role];
  const checklist = [
    { label: 'Name, email & phone', done: draft.checks.identityReady },
    { label: 'Strong password confirmed', done: draft.checks.passwordReady },
    { label: `${roleMeta.label} details`, done: draft.checks.roleDetailsReady },
    ...(draft.role === 'DOCTOR'
      ? [{ label: 'Medical certificate attached', done: draft.checks.certificateReady }]
      : []),
  ];

  const completedCount = checklist.filter((item) => item.done).length;
  const progressPct = Math.round((completedCount / checklist.length) * 100);

  return (
    <div>
      <div className="sc-auth-heading">
        <h1 className="sc-auth-heading__title">Create your account</h1>
        <p className="sc-auth-heading__subtitle">
          {draft.role !== 'PATIENT'
            ? 'Doctor and Safety Officer accounts are reviewed and approved independently by all three administrators before login.'
            : 'Register your account to access your SafeCare Space role portal immediately.'}
        </p>
      </div>

      <div className="sc-auth-split">
        <section className="sc-auth-panel">
          <RegistrationForm onDraftChange={handleDraftChange} />
        </section>

        <aside
          className="sc-auth-panel sc-auth-panel--sticky"
          aria-label="Your progress and approval steps"
        >
          <div className="sc-readiness">
            <div className="sc-readiness__head">
              <span>Your progress</span>
              <span>
                {completedCount} of {checklist.length}
              </span>
            </div>
            <div className="sc-readiness__track" aria-hidden="true">
              <div className="sc-readiness__fill" style={{ width: `${progressPct}%` }} />
            </div>
            <ul className="sc-readiness__list">
              {checklist.map((item) => (
                <li
                  key={item.label}
                  className={classNames(
                    'sc-readiness__item',
                    item.done && 'sc-readiness__item--done'
                  )}
                >
                  <span className="sc-readiness__dot" aria-hidden="true">
                    {item.done ? '✓' : ''}
                  </span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="sc-approval-strip">
            <div className="sc-approval-strip__title">What happens next</div>
            {draft.role !== 'PATIENT' ? (
              <ol className="sc-steps-list">
                <li className="sc-steps-list__item">
                  <span className="sc-steps-list__num">1</span>
                  <div>
                    <div className="sc-steps-list__title">You send your details</div>
                    <p className="sc-steps-list__desc">Your account waits for approval.</p>
                  </div>
                </li>
                <li className="sc-steps-list__item">
                  <span className="sc-steps-list__num">2</span>
                  <div>
                    <div className="sc-steps-list__title">All three admins review it</div>
                    <p className="sc-steps-list__desc">Admin 1, Admin 2, and Admin 3 each vote separately.</p>
                  </div>
                </li>
                <li className="sc-steps-list__item">
                  <span className="sc-steps-list__num">3</span>
                  <div>
                    <div className="sc-steps-list__title">Your account opens</div>
                    <p className="sc-steps-list__desc">After all three approve, you can log in.</p>
                  </div>
                </li>
              </ol>
            ) : (
              <ol className="sc-steps-list">
                <li className="sc-steps-list__item">
                  <span className="sc-steps-list__num">1</span>
                  <div>
                    <div className="sc-steps-list__title">Account created immediately</div>
                    <p className="sc-steps-list__desc">Your details are validated and saved securely.</p>
                  </div>
                </li>
                <li className="sc-steps-list__item">
                  <span className="sc-steps-list__num">2</span>
                  <div>
                    <div className="sc-steps-list__title">Direct sign-in access</div>
                    <p className="sc-steps-list__desc">
                      Log in right away to open your {roleMeta.label} dashboard.
                    </p>
                  </div>
                </li>
              </ol>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
