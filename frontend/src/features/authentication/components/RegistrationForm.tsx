import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common';
import { Alert } from '@/components/feedback';
import { FormField, Input, Select } from '@/components/forms';
import { ROUTES } from '@/constants';
import { extractApiError } from '@/services/api';
import type { PublicRegistrableRole } from '@/types';
import { authService } from '../services/authService';
import type { FieldValidationErrors } from '../types/auth.types';
import { isStrongPassword, PasswordInput } from './PasswordInput';
import { RoleSelector } from './RoleSelector';
import './auth.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[0-9\s\-()]{7,20}$/;
const ALLOWED_CERTIFICATE_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_CERTIFICATE_BYTES = 5 * 1024 * 1024; // 5 MB

const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to specify' },
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Non-binary', label: 'Non-binary' },
  { value: 'Other', label: 'Other' },
];

export function RegistrationForm() {
  const navigate = useNavigate();

  const [role, setRole] = useState<PublicRegistrableRole>('PATIENT');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Role-specific fields
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [specialisation, setSpecialisation] = useState('');
  const [qualification, setQualification] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [certificate, setCertificate] = useState<File | null>(null);

  const [fieldErrors, setFieldErrors] = useState<FieldValidationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const handleRoleChange = (nextRole: PublicRegistrableRole) => {
    setRole(nextRole);
    setFieldErrors({});
    setFormError(null);
    if (nextRole !== 'DOCTOR') {
      setCertificate(null);
    }
  };

  const handleCertificateChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    clearFieldError('certificate');

    if (!file) {
      setCertificate(null);
      return;
    }

    const lowerName = file.name.toLowerCase();
    const validExt =
      lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.png');
    if (!validExt || !ALLOWED_CERTIFICATE_TYPES.includes(file.type.toLowerCase())) {
      setCertificate(null);
      setFieldErrors((prev) => ({
        ...prev,
        certificate: 'Only JPG, JPEG, or PNG images are accepted.',
      }));
      return;
    }

    if (file.size > MAX_CERTIFICATE_BYTES) {
      setCertificate(null);
      setFieldErrors((prev) => ({
        ...prev,
        certificate: 'Certificate image must be 5 MB or smaller.',
      }));
      return;
    }

    setCertificate(file);
  };

  const validate = (): boolean => {
    const errors: FieldValidationErrors = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }

    if (!phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (!PHONE_PATTERN.test(phone.trim())) {
      errors.phone = 'Enter a valid phone number (7 to 20 digits/characters).';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (!isStrongPassword(password)) {
      errors.password =
        'Password must be at least 8 characters and include uppercase, lowercase, a digit, and a special character.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (role === 'PATIENT') {
      if (!dateOfBirth) {
        errors.dateOfBirth = 'Date of birth is required.';
      } else {
        const parsed = new Date(dateOfBirth);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (Number.isNaN(parsed.getTime()) || parsed >= today) {
          errors.dateOfBirth = 'Date of birth must be in the past.';
        }
      }
    }

    if (role === 'DOCTOR') {
      if (!registrationNumber.trim()) {
        errors.registrationNumber = 'Medical registration or licence number is required.';
      }
      if (!specialisation.trim()) {
        errors.specialisation = 'Specialisation is required.';
      }
      if (!qualification.trim()) {
        errors.qualification = 'Qualification is required.';
      }
      if (!organisation.trim()) {
        errors.organisation = 'Hospital or clinic name is required.';
      }
      if (!certificate) {
        errors.certificate = 'Medical certificate image (JPG, JPEG, or PNG) is required.';
      }
    }

    if (role === 'NURSE') {
      if (!registrationNumber.trim()) {
        errors.registrationNumber = 'Nursing registration number is required.';
      }
      if (!qualification.trim()) {
        errors.qualification = 'Qualification is required.';
      }
      if (!organisation.trim()) {
        errors.organisation = 'Hospital or clinic name is required.';
      }
    }

    if (role === 'SAFETY_OFFICER') {
      if (!registrationNumber.trim()) {
        errors.registrationNumber = 'Employee identification number is required.';
      }
      if (!organisation.trim()) {
        errors.organisation = 'Organisation is required.';
      }
    }

    if (role === 'ASTRONAUT') {
      if (!registrationNumber.trim()) {
        errors.registrationNumber = 'Employee or agency identification number is required.';
      }
      if (!organisation.trim()) {
        errors.organisation = 'Organisation or space agency is required.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await authService.register({
        fullName,
        email,
        phone,
        password,
        confirmPassword,
        role,
        dateOfBirth: role === 'PATIENT' ? dateOfBirth : undefined,
        gender: role === 'PATIENT' ? gender : undefined,
        registrationNumber: role !== 'PATIENT' ? registrationNumber : undefined,
        specialisation: role === 'DOCTOR' ? specialisation : undefined,
        qualification: role === 'DOCTOR' || role === 'NURSE' ? qualification : undefined,
        organisation: role !== 'PATIENT' ? organisation : undefined,
        certificate: role === 'DOCTOR' ? certificate : null,
      });

      if (response.status === 'ACTIVE') {
        navigate(ROUTES.LOGIN, {
          replace: true,
          state: {
            registrationSuccess: response.message,
            registeredEmail: email.trim(),
          },
        });
        return;
      }

      // Security invariant: pending accounts never auto-login; route to Pending Approval screen.
      navigate(ROUTES.PENDING_APPROVAL, {
        replace: true,
        state: {
          message: response.message,
          status: response.status,
          registeredRole: role,
        },
      });
    } catch (err) {
      const apiError = extractApiError(err);
      if (apiError.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...apiError.fieldErrors }));
      }
      setFormError(apiError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="sc-stack" noValidate>
      {formError && (
        <Alert variant="danger" title="Registration Could Not Be Completed">
          {formError}
        </Alert>
      )}

      <div className="sc-stack-sm">
        <div className="sc-form-section-title">1. Select Your Role</div>
        <RoleSelector value={role} onChange={handleRoleChange} disabled={isSubmitting} />
        {fieldErrors.role && (
          <span className="sc-field__error" role="alert">
            {fieldErrors.role}
          </span>
        )}
      </div>

      <div className="sc-stack-sm">
        <div className="sc-form-section-title">2. Account Information</div>

        <FormField id="reg-full-name" label="Full Name" required error={fieldErrors.fullName}>
          <Input
            id="reg-full-name"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError('fullName');
            }}
            placeholder="Enter full name"
            autoComplete="name"
            disabled={isSubmitting}
          />
        </FormField>

        <div className="sc-form-grid-2">
          <FormField id="reg-email" label="Email Address" required error={fieldErrors.email}>
            <Input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              placeholder="name@hospital.example"
              autoComplete="email"
              disabled={isSubmitting}
            />
          </FormField>

          <FormField id="reg-phone" label="Phone Number" required error={fieldErrors.phone}>
            <Input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearFieldError('phone');
              }}
              placeholder="+1 555 010 2020"
              autoComplete="tel"
              disabled={isSubmitting}
            />
          </FormField>
        </div>

        <FormField id="reg-password" label="Password" required error={fieldErrors.password}>
          <PasswordInput
            id="reg-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError('password');
            }}
            placeholder="Create a strong password"
            autoComplete="new-password"
            showStrengthChecklist
            disabled={isSubmitting}
          />
        </FormField>

        <FormField
          id="reg-confirm-password"
          label="Confirm Password"
          required
          error={fieldErrors.confirmPassword}
        >
          <PasswordInput
            id="reg-confirm-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearFieldError('confirmPassword');
            }}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            disabled={isSubmitting}
          />
        </FormField>
      </div>

      <div className="sc-stack-sm">
        <div className="sc-form-section-title">3. Role-Specific Details</div>

        {role === 'PATIENT' && (
          <div className="sc-form-grid-2">
            <FormField
              id="reg-dob"
              label="Date of Birth"
              required
              error={fieldErrors.dateOfBirth}
            >
              <Input
                id="reg-dob"
                type="date"
                value={dateOfBirth}
                onChange={(e) => {
                  setDateOfBirth(e.target.value);
                  clearFieldError('dateOfBirth');
                }}
                disabled={isSubmitting}
              />
            </FormField>

            <FormField id="reg-gender" label="Gender (Optional)" error={fieldErrors.gender}>
              <Select
                id="reg-gender"
                value={gender}
                options={GENDER_OPTIONS}
                onChange={(e) => setGender(e.target.value)}
                disabled={isSubmitting}
              />
            </FormField>
          </div>
        )}

        {role === 'DOCTOR' && (
          <div className="sc-stack-sm">
            <div className="sc-form-grid-2">
              <FormField
                id="reg-doc-number"
                label="Medical Registration / Licence Number"
                required
                error={fieldErrors.registrationNumber}
              >
                <Input
                  id="reg-doc-number"
                  type="text"
                  value={registrationNumber}
                  onChange={(e) => {
                    setRegistrationNumber(e.target.value);
                    clearFieldError('registrationNumber');
                  }}
                  placeholder="e.g., MED-2026-00412"
                  disabled={isSubmitting}
                />
              </FormField>

              <FormField
                id="reg-doc-specialisation"
                label="Specialisation"
                required
                error={fieldErrors.specialisation}
              >
                <Input
                  id="reg-doc-specialisation"
                  type="text"
                  value={specialisation}
                  onChange={(e) => {
                    setSpecialisation(e.target.value);
                    clearFieldError('specialisation');
                  }}
                  placeholder="e.g., Cardiology, Oncology"
                  disabled={isSubmitting}
                />
              </FormField>
            </div>

            <div className="sc-form-grid-2">
              <FormField
                id="reg-doc-qualification"
                label="Qualification"
                required
                error={fieldErrors.qualification}
              >
                <Input
                  id="reg-doc-qualification"
                  type="text"
                  value={qualification}
                  onChange={(e) => {
                    setQualification(e.target.value);
                    clearFieldError('qualification');
                  }}
                  placeholder="e.g., MBBS, MD"
                  disabled={isSubmitting}
                />
              </FormField>

              <FormField
                id="reg-doc-org"
                label="Hospital or Clinic Name"
                required
                error={fieldErrors.organisation}
              >
                <Input
                  id="reg-doc-org"
                  type="text"
                  value={organisation}
                  onChange={(e) => {
                    setOrganisation(e.target.value);
                    clearFieldError('organisation');
                  }}
                  placeholder="Hospital or clinic name"
                  disabled={isSubmitting}
                />
              </FormField>
            </div>

            <FormField
              id="reg-doc-certificate"
              label="Medical Certificate Image (JPG, JPEG, or PNG)"
              required
              hint="Stored privately for administrator review. Maximum size: 5 MB."
              error={fieldErrors.certificate}
            >
              <Input
                id="reg-doc-certificate"
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={handleCertificateChange}
                disabled={isSubmitting}
              />
              {certificate && (
                <div className="sc-file-summary">
                  Selected file: <strong>{certificate.name}</strong> (
                  {(certificate.size / 1024).toFixed(1)} KB)
                </div>
              )}
            </FormField>
          </div>
        )}

        {role === 'NURSE' && (
          <div className="sc-stack-sm">
            <div className="sc-form-grid-2">
              <FormField
                id="reg-nurse-number"
                label="Nursing Registration Number"
                required
                error={fieldErrors.registrationNumber}
              >
                <Input
                  id="reg-nurse-number"
                  type="text"
                  value={registrationNumber}
                  onChange={(e) => {
                    setRegistrationNumber(e.target.value);
                    clearFieldError('registrationNumber');
                  }}
                  placeholder="e.g., RN-2026-0192"
                  disabled={isSubmitting}
                />
              </FormField>

              <FormField
                id="reg-nurse-qualification"
                label="Qualification"
                required
                error={fieldErrors.qualification}
              >
                <Input
                  id="reg-nurse-qualification"
                  type="text"
                  value={qualification}
                  onChange={(e) => {
                    setQualification(e.target.value);
                    clearFieldError('qualification');
                  }}
                  placeholder="e.g., BSc Nursing"
                  disabled={isSubmitting}
                />
              </FormField>
            </div>

            <FormField
              id="reg-nurse-org"
              label="Hospital or Clinic Name"
              required
              error={fieldErrors.organisation}
            >
              <Input
                id="reg-nurse-org"
                type="text"
                value={organisation}
                onChange={(e) => {
                  setOrganisation(e.target.value);
                  clearFieldError('organisation');
                }}
                placeholder="Hospital or clinic name"
                disabled={isSubmitting}
              />
            </FormField>
          </div>
        )}

        {role === 'SAFETY_OFFICER' && (
          <div className="sc-form-grid-2">
            <FormField
              id="reg-so-id"
              label="Employee Identification Number"
              required
              error={fieldErrors.registrationNumber}
            >
              <Input
                id="reg-so-id"
                type="text"
                value={registrationNumber}
                onChange={(e) => {
                  setRegistrationNumber(e.target.value);
                  clearFieldError('registrationNumber');
                }}
                placeholder="e.g., RSO-8841"
                disabled={isSubmitting}
              />
            </FormField>

            <FormField
              id="reg-so-org"
              label="Organisation"
              required
              error={fieldErrors.organisation}
            >
              <Input
                id="reg-so-org"
                type="text"
                value={organisation}
                onChange={(e) => {
                  setOrganisation(e.target.value);
                  clearFieldError('organisation');
                }}
                placeholder="Hospital or safety department"
                disabled={isSubmitting}
              />
            </FormField>
          </div>
        )}

        {role === 'ASTRONAUT' && (
          <div className="sc-form-grid-2">
            <FormField
              id="reg-astro-id"
              label="Employee or Agency Identification Number"
              required
              error={fieldErrors.registrationNumber}
            >
              <Input
                id="reg-astro-id"
                type="text"
                value={registrationNumber}
                onChange={(e) => {
                  setRegistrationNumber(e.target.value);
                  clearFieldError('registrationNumber');
                }}
                placeholder="e.g., AST-0042"
                disabled={isSubmitting}
              />
            </FormField>

            <FormField
              id="reg-astro-org"
              label="Organisation or Space Agency"
              required
              error={fieldErrors.organisation}
            >
              <Input
                id="reg-astro-org"
                type="text"
                value={organisation}
                onChange={(e) => {
                  setOrganisation(e.target.value);
                  clearFieldError('organisation');
                }}
                placeholder="Organisation or space agency"
                disabled={isSubmitting}
              />
            </FormField>
          </div>
        )}
      </div>

      <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
        {isSubmitting ? 'Submitting Registration...' : 'Submit Registration Request'}
      </Button>
    </form>
  );
}
