import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common';
import { Alert } from '@/components/feedback';
import { FormField, Input, Select } from '@/components/forms';
import { ROUTES } from '@/constants';
import { extractApiError } from '@/services/api';
import type { PublicRegistrableRole } from '@/types';
import { classNames } from '@/utils';
import { authService } from '../services/authService';
import type { FieldValidationErrors } from '../types/auth.types';
import { isStrongPassword, PasswordInput } from './PasswordInput';
import './auth.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[0-9\s\-()]{7,20}$/;
const ALLOWED_CERTIFICATE_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_CERTIFICATE_BYTES = 5 * 1024 * 1024; // 5 MB

const ROLE_OPTIONS: Array<{ value: PublicRegistrableRole; label: string }> = [
  { value: 'PATIENT', label: 'Patient' },
  { value: 'DOCTOR', label: 'Doctor' },
  { value: 'NURSE', label: 'Nurse' },
  { value: 'SAFETY_OFFICER', label: 'Safety Officer' },
  { value: 'ASTRONAUT', label: 'Astronaut' },
];

const ROLE_SECTION_TITLES: Record<PublicRegistrableRole, string> = {
  PATIENT: 'Patient details',
  DOCTOR: 'Doctor details',
  NURSE: 'Nurse details',
  SAFETY_OFFICER: 'Safety Officer details',
  ASTRONAUT: 'Astronaut details',
};

const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to specify' },
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Non-binary', label: 'Non-binary' },
  { value: 'Other', label: 'Other' },
];

export interface RegistrationLiveDraft {
  role: PublicRegistrableRole;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  registrationNumber: string;
  specialisation: string;
  qualification: string;
  organisation: string;
  certificateName: string | null;
  certificatePreviewUrl: string | null;
  checks: {
    identityReady: boolean;
    passwordReady: boolean;
    roleDetailsReady: boolean;
    certificateReady: boolean;
  };
}

export interface RegistrationFormProps {
  onDraftChange?: (draft: RegistrationLiveDraft) => void;
}

export function RegistrationForm({ onDraftChange }: RegistrationFormProps) {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [role, setRole] = useState<PublicRegistrableRole>('DOCTOR');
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
  const [certificatePreviewUrl, setCertificatePreviewUrl] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldValidationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live per-field validity checks
  const isNameValid = fullName.trim().length >= 2;
  const isEmailValid = EMAIL_PATTERN.test(email.trim());
  const isPhoneValid = PHONE_PATTERN.test(phone.trim());
  const isPasswordValid = isStrongPassword(password);
  const isConfirmValid = Boolean(confirmPassword) && password === confirmPassword;

  const isDobValid = (() => {
    if (!dateOfBirth) return false;
    const parsed = new Date(dateOfBirth);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return !Number.isNaN(parsed.getTime()) && parsed < today;
  })();

  const identityReady = isNameValid && isEmailValid && isPhoneValid;
  const passwordReady = isPasswordValid && isConfirmValid;

  const roleDetailsReady = (() => {
    switch (role) {
      case 'PATIENT':
        return isDobValid;
      case 'DOCTOR':
        return Boolean(
          registrationNumber.trim() &&
            specialisation.trim() &&
            qualification.trim() &&
            organisation.trim()
        );
      case 'NURSE':
        return Boolean(registrationNumber.trim() && qualification.trim() && organisation.trim());
      case 'SAFETY_OFFICER':
      case 'ASTRONAUT':
        return Boolean(registrationNumber.trim() && organisation.trim());
    }
  })();

  const certificateReady = role !== 'DOCTOR' || Boolean(certificate);

  useEffect(() => {
    if (!certificate) {
      setCertificatePreviewUrl(null);
      return;
    }
    const url =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
        ? URL.createObjectURL(certificate)
        : null;
    setCertificatePreviewUrl(url);
    return () => {
      if (url && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(url);
      }
    };
  }, [certificate]);

  useEffect(() => {
    onDraftChange?.({
      role,
      fullName,
      email,
      phone,
      dateOfBirth,
      registrationNumber,
      specialisation,
      qualification,
      organisation,
      certificateName: certificate?.name ?? null,
      certificatePreviewUrl,
      checks: {
        identityReady,
        passwordReady,
        roleDetailsReady,
        certificateReady,
      },
    });
  }, [
    onDraftChange,
    role,
    fullName,
    email,
    phone,
    dateOfBirth,
    registrationNumber,
    specialisation,
    qualification,
    organisation,
    certificate,
    certificatePreviewUrl,
    identityReady,
    passwordReady,
    roleDetailsReady,
    certificateReady,
  ]);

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

  const applyCertificateFile = (file: File | null) => {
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

  const handleCertificateChange = (event: ChangeEvent<HTMLInputElement>) => {
    applyCertificateFile(event.target.files?.[0] ?? null);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isSubmitting) {
      setIsDraggingFile(true);
    }
  };

  const handleDragLeave = () => {
    setIsDraggingFile(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingFile(false);
    if (isSubmitting) return;
    const dropped = event.dataTransfer.files?.[0] ?? null;
    applyCertificateFile(dropped);
  };

  const validate = (): boolean => {
    const errors: FieldValidationErrors = {};

    if (!isNameValid) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!isEmailValid) {
      errors.email = 'Enter a valid email address.';
    }

    if (!phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (!isPhoneValid) {
      errors.phone = 'Enter a valid phone number (7 to 20 digits/characters).';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (!isPasswordValid) {
      errors.password =
        'Use at least 8 characters with uppercase, lowercase, a number, and a special character.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (!isConfirmValid) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (role === 'PATIENT') {
      if (!dateOfBirth) {
        errors.dateOfBirth = 'Date of birth is required.';
      } else if (!isDobValid) {
        errors.dateOfBirth = 'Date of birth must be in the past.';
      }
    }

    if (role === 'DOCTOR') {
      if (!registrationNumber.trim()) errors.registrationNumber = 'Licence number is required.';
      if (!specialisation.trim()) errors.specialisation = 'Specialisation is required.';
      if (!qualification.trim()) errors.qualification = 'Qualification is required.';
      if (!organisation.trim()) errors.organisation = 'Hospital or clinic name is required.';
      if (!certificate) errors.certificate = 'Medical certificate (JPG or PNG) is required.';
    }

    if (role === 'NURSE') {
      if (!registrationNumber.trim())
        errors.registrationNumber = 'Nursing registration number is required.';
      if (!qualification.trim()) errors.qualification = 'Qualification is required.';
      if (!organisation.trim()) errors.organisation = 'Hospital or clinic name is required.';
    }

    if (role === 'SAFETY_OFFICER') {
      if (!registrationNumber.trim()) errors.registrationNumber = 'Employee ID is required.';
      if (!organisation.trim()) errors.organisation = 'Organisation is required.';
    }

    if (role === 'ASTRONAUT') {
      if (!registrationNumber.trim())
        errors.registrationNumber = 'Employee or agency ID is required.';
      if (!organisation.trim()) errors.organisation = 'Organisation or space agency is required.';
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
        <Alert variant="danger" title="Registration could not be completed">
          {formError}
        </Alert>
      )}

      <div>
        <h2 className="sc-auth-section-heading">I am registering as</h2>
        <div className="sc-role-pills" role="radiogroup" aria-label="Account role">
          {ROLE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={role === opt.value}
              disabled={isSubmitting}
              onClick={() => handleRoleChange(opt.value)}
              className={classNames(
                'sc-role-pill',
                role === opt.value && 'sc-role-pill--active'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <hr className="sc-auth-divider" />

      <div>
        <h2 className="sc-auth-section-heading">Your details</h2>
        <div className="sc-stack-sm">
          <FormField id="reg-full-name" label="Full name" required error={fieldErrors.fullName}>
            <div className="sc-input-status-wrap">
              <Input
                id="reg-full-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  clearFieldError('fullName');
                }}
                placeholder="Dr. Asha Nair"
                autoComplete="name"
                disabled={isSubmitting}
              />
              {isNameValid && <span className="sc-input-valid-mark" aria-hidden="true">✓</span>}
            </div>
          </FormField>

          <div className="sc-form-grid-2">
            <FormField id="reg-email" label="Email" required error={fieldErrors.email}>
              <div className="sc-input-status-wrap">
                <Input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="name@hospital.org"
                  autoComplete="email"
                  disabled={isSubmitting}
                />
                {isEmailValid && <span className="sc-input-valid-mark" aria-hidden="true">✓</span>}
              </div>
            </FormField>

            <FormField id="reg-phone" label="Phone number" required error={fieldErrors.phone}>
              <div className="sc-input-status-wrap">
                <Input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearFieldError('phone');
                  }}
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                  disabled={isSubmitting}
                />
                {isPhoneValid && <span className="sc-input-valid-mark" aria-hidden="true">✓</span>}
              </div>
            </FormField>
          </div>

          <div className="sc-form-grid-2">
            <FormField id="reg-password" label="Password" required error={fieldErrors.password}>
              <PasswordInput
                id="reg-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError('password');
                }}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                showStrengthChecklist
                disabled={isSubmitting}
              />
            </FormField>

            <FormField
              id="reg-confirm-password"
              label="Confirm password"
              required
              error={
                fieldErrors.confirmPassword ||
                (confirmPassword && !isConfirmValid ? 'Passwords do not match yet.' : undefined)
              }
              hint={isConfirmValid ? 'Passwords match.' : undefined}
            >
              <PasswordInput
                id="reg-confirm-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearFieldError('confirmPassword');
                }}
                placeholder="Re-enter password"
                autoComplete="new-password"
                disabled={isSubmitting}
              />
            </FormField>
          </div>
        </div>
      </div>

      <hr className="sc-auth-divider" />

      <div>
        <h2 className="sc-auth-section-heading">{ROLE_SECTION_TITLES[role]}</h2>

        {role === 'PATIENT' && (
          <div className="sc-form-grid-2">
            <FormField
              id="reg-dob"
              label="Date of birth"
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

            <FormField id="reg-gender" label="Gender (optional)" error={fieldErrors.gender}>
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
                label="Licence number"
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
                  placeholder="MED-1002"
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
                  placeholder="Cardiology"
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
                  placeholder="MBBS, MD"
                  disabled={isSubmitting}
                />
              </FormField>

              <FormField
                id="reg-doc-org"
                label="Hospital or clinic"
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
                  placeholder="City General Hospital"
                  disabled={isSubmitting}
                />
              </FormField>
            </div>

            <FormField
              id="reg-doc-certificate"
              label="Certificate"
              required
              error={fieldErrors.certificate}
            >
              <div
                className={classNames(
                  'sc-upload-box',
                  isDraggingFile && 'sc-upload-box--dragging',
                  Boolean(certificate) && 'sc-upload-box--filled'
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="sc-upload-box__left">
                  {certificatePreviewUrl && (
                    <img
                      src={certificatePreviewUrl}
                      alt="Uploaded certificate preview"
                      className="sc-upload-box__thumb"
                    />
                  )}
                  <div className="sc-upload-box__meta">
                    <div className="sc-upload-box__name">
                      {certificate
                        ? certificate.name
                        : isDraggingFile
                          ? 'Drop certificate image here'
                          : 'Drag & drop or choose certificate'}
                    </div>
                    <div className="sc-upload-box__hint">
                      {certificate
                        ? `${(certificate.size / 1024).toFixed(1)} KB • Stored privately`
                        : 'JPG or PNG, up to 5 MB'}
                    </div>
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  id="reg-doc-certificate"
                  type="file"
                  className="sc-upload-box__input"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={handleCertificateChange}
                  disabled={isSubmitting}
                />
                <div className="sc-row" style={{ gap: 'var(--space-2)' }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isSubmitting}
                  >
                    {certificate ? 'Change file' : 'Choose file'}
                  </Button>
                  {certificate && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setCertificate(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      disabled={isSubmitting}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </FormField>
          </div>
        )}

        {role === 'NURSE' && (
          <div className="sc-stack-sm">
            <div className="sc-form-grid-2">
              <FormField
                id="reg-nurse-number"
                label="Nursing registration number"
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
                  placeholder="RN-2041"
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
                  placeholder="BSc Nursing"
                  disabled={isSubmitting}
                />
              </FormField>
            </div>

            <FormField
              id="reg-nurse-org"
              label="Hospital or clinic"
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
                placeholder="City General Hospital"
                disabled={isSubmitting}
              />
            </FormField>
          </div>
        )}

        {role === 'SAFETY_OFFICER' && (
          <div className="sc-form-grid-2">
            <FormField
              id="reg-so-id"
              label="Employee ID"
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
                placeholder="RSO-8841"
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
                placeholder="Radiation Safety Department"
                disabled={isSubmitting}
              />
            </FormField>
          </div>
        )}

        {role === 'ASTRONAUT' && (
          <div className="sc-form-grid-2">
            <FormField
              id="reg-astro-id"
              label="Employee or agency ID"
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
                placeholder="AST-0042"
                disabled={isSubmitting}
              />
            </FormField>

            <FormField
              id="reg-astro-org"
              label="Organisation or space agency"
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
                placeholder="Space agency or programme"
                disabled={isSubmitting}
              />
            </FormField>
          </div>
        )}
      </div>

      <Button type="submit" variant="primary" size="lg" fullWidth disabled={isSubmitting}>
        {isSubmitting
          ? role === 'DOCTOR'
            ? 'Sending for 3-admin approval...'
            : 'Creating account...'
          : role === 'DOCTOR'
            ? 'Send for 3-admin approval'
            : 'Create account'}
      </Button>
    </form>
  );
}
