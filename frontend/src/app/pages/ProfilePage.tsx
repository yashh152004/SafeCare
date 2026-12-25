import { useEffect, useState, type FormEvent } from 'react';
import { Badge, Button, Card, PageHeader } from '@/components/common';
import { Alert, LoadingSpinner } from '@/components/feedback';
import { FormField, Input, Select } from '@/components/forms';
import { ROLE_METADATA } from '@/constants';
import { authService, PasswordInput } from '@/features/authentication';
import { useAuth } from '@/hooks';
import { extractApiError } from '@/services/api';
import type { User } from '@/types';

const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to specify' },
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Non-binary', label: 'Non-binary' },
  { value: 'Other', label: 'Other' },
];

/**
 * Shared Profile & Password Management page (Phase 1B integration over Phase 1A APIs).
 * Uses GET /api/users/me, PUT /api/users/me, and PUT /api/users/me/password.
 * Role, account status, and email are strictly read-only.
 */
export function ProfilePage() {
  const { user, refreshSession } = useAuth();

  const [profile, setProfile] = useState<User | null>(user);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Editable permitted fields
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth ?? '');
  const [gender, setGender] = useState(user?.gender ?? '');
  const [specialisation, setSpecialisation] = useState(user?.specialisation ?? '');
  const [qualification, setQualification] = useState(user?.qualification ?? '');
  const [organisation, setOrganisation] = useState(user?.organisation ?? '');

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileFieldErrors, setProfileFieldErrors] = useState<Record<string, string>>({});

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const fetched = await authService.getOwnProfile();
        if (!active) return;
        setProfile(fetched);
        setFullName(fetched.fullName);
        setPhone(fetched.phone);
        setDateOfBirth(fetched.dateOfBirth ?? '');
        setGender(fetched.gender ?? '');
        setSpecialisation(fetched.specialisation ?? '');
        setQualification(fetched.qualification ?? '');
        setOrganisation(fetched.organisation ?? '');
      } catch (err) {
        if (!active) return;
        setLoadError(extractApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading your profile..." />;
  }

  if (!profile) {
    return (
      <Alert variant="danger" title="Profile Unavailable">
        {loadError || 'Unable to load your profile information.'}
      </Alert>
    );
  }

  const roleMeta = ROLE_METADATA[profile.role];

  const handleProfileSave = async (event: FormEvent) => {
    event.preventDefault();
    setProfileError(null);
    setProfileMessage(null);
    setProfileFieldErrors({});
    setSavingProfile(true);

    try {
      const updated = await authService.updateOwnProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        dateOfBirth: profile.role === 'PATIENT' && dateOfBirth ? dateOfBirth : undefined,
        gender: profile.role === 'PATIENT' ? gender : undefined,
        specialisation: profile.role === 'DOCTOR' ? specialisation.trim() : undefined,
        qualification:
          profile.role === 'DOCTOR' || profile.role === 'NURSE' ? qualification.trim() : undefined,
        organisation:
          profile.role !== 'PATIENT' && profile.role !== 'ADMIN' ? organisation.trim() : undefined,
      });
      setProfile(updated);
      setProfileMessage('Your profile details have been updated.');
      await refreshSession();
    } catch (err) {
      const apiError = extractApiError(err);
      setProfileError(apiError.message);
      if (apiError.fieldErrors) {
        setProfileFieldErrors(apiError.fieldErrors);
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    setPasswordFieldErrors({});
    setSavingPassword(true);

    try {
      const res = await authService.changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setPasswordMessage(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      const apiError = extractApiError(err);
      setPasswordError(apiError.message);
      if (apiError.fieldErrors) {
        setPasswordFieldErrors(apiError.fieldErrors);
      }
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="sc-stack">
      <PageHeader
        title="My Profile"
        subtitle="Review your verified account identity, update permitted contact details, and manage your password."
      />

      {loadError && (
        <Alert variant="warning" title="Notice">
          {loadError}
        </Alert>
      )}

      <Card title="Account Identity" subtitle="Role and account status are managed by administrators">
        <div className="sc-grid-3">
          <div>
            <div className="sc-field__hint">Full Name</div>
            <div style={{ fontWeight: 600, marginTop: 4 }}>{profile.fullName}</div>
          </div>
          <div>
            <div className="sc-field__hint">Email Address</div>
            <div style={{ fontWeight: 600, marginTop: 4 }}>{profile.email}</div>
          </div>
          <div>
            <div className="sc-field__hint">Role &amp; Account Status</div>
            <div className="sc-row" style={{ marginTop: 6 }}>
              <Badge variant="info">{roleMeta.label}</Badge>
              <Badge variant="success">{profile.accountStatus}</Badge>
            </div>
          </div>
        </div>
      </Card>

      <div className="sc-grid-2">
        <Card title="Edit Profile Details" subtitle="Permitted self-service profile fields">
          <form onSubmit={handleProfileSave} className="sc-stack" noValidate>
            {profileMessage && <Alert variant="success">{profileMessage}</Alert>}
            {profileError && <Alert variant="danger">{profileError}</Alert>}

            <FormField id="prof-name" label="Full Name" required error={profileFieldErrors.fullName}>
              <Input
                id="prof-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={savingProfile}
              />
            </FormField>

            <FormField id="prof-phone" label="Phone Number" required error={profileFieldErrors.phone}>
              <Input
                id="prof-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={savingProfile}
              />
            </FormField>

            {profile.role === 'PATIENT' && (
              <>
                <FormField
                  id="prof-dob"
                  label="Date of Birth"
                  error={profileFieldErrors.dateOfBirth}
                >
                  <Input
                    id="prof-dob"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    disabled={savingProfile}
                  />
                </FormField>
                <FormField id="prof-gender" label="Gender" error={profileFieldErrors.gender}>
                  <Select
                    id="prof-gender"
                    value={gender}
                    options={GENDER_OPTIONS}
                    onChange={(e) => setGender(e.target.value)}
                    disabled={savingProfile}
                  />
                </FormField>
              </>
            )}

            {profile.role === 'DOCTOR' && (
              <FormField
                id="prof-spec"
                label="Specialisation"
                error={profileFieldErrors.specialisation}
              >
                <Input
                  id="prof-spec"
                  value={specialisation}
                  onChange={(e) => setSpecialisation(e.target.value)}
                  disabled={savingProfile}
                />
              </FormField>
            )}

            {(profile.role === 'DOCTOR' || profile.role === 'NURSE') && (
              <FormField
                id="prof-qual"
                label="Qualification"
                error={profileFieldErrors.qualification}
              >
                <Input
                  id="prof-qual"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  disabled={savingProfile}
                />
              </FormField>
            )}

            {profile.role !== 'PATIENT' && profile.role !== 'ADMIN' && (
              <FormField
                id="prof-org"
                label="Organisation"
                error={profileFieldErrors.organisation}
              >
                <Input
                  id="prof-org"
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  disabled={savingProfile}
                />
              </FormField>
            )}

            <Button type="submit" variant="primary" disabled={savingProfile}>
              {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
            </Button>
          </form>
        </Card>

        <Card title="Change Password" subtitle="Current password verification required">
          <form onSubmit={handlePasswordChange} className="sc-stack" noValidate>
            {passwordMessage && <Alert variant="success">{passwordMessage}</Alert>}
            {passwordError && <Alert variant="danger">{passwordError}</Alert>}

            <FormField
              id="pwd-current"
              label="Current Password"
              required
              error={passwordFieldErrors.currentPassword}
            >
              <PasswordInput
                id="pwd-current"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                disabled={savingPassword}
              />
            </FormField>

            <FormField
              id="pwd-new"
              label="New Password"
              required
              error={passwordFieldErrors.newPassword}
            >
              <PasswordInput
                id="pwd-new"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                showStrengthChecklist
                disabled={savingPassword}
              />
            </FormField>

            <FormField
              id="pwd-confirm"
              label="Confirm New Password"
              required
              error={passwordFieldErrors.confirmNewPassword}
            >
              <PasswordInput
                id="pwd-confirm"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                autoComplete="new-password"
                disabled={savingPassword}
              />
            </FormField>

            <Button type="submit" variant="primary" disabled={savingPassword}>
              {savingPassword ? 'Updating Password...' : 'Update Password'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
