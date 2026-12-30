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
import { FormField, Input, Select, SpecialisationField } from '@/components/forms';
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
  { value: 'SAFETY_OFFICER', label: 'Safety Officer' },
];

const ROLE_SECTION_TITLES: Record<PublicRegistrableRole, string> = {
  PATIENT: 'Patient details',
  DOCTOR: 'Doctor details',
  SAFETY_OFFICER: 'Safety Officer details',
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
      case 'SAFETY_OFFICER':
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
        certificate: 'That file type does not work. Choose a JPG or PNG image.',
      }));
      return;
    }

    if (file.size > MAX_CERTIFICATE_BYTES) {
      setCertificate(null);
      setFieldErrors((prev) => ({
        ...prev,
        certificate: 'That image is over 5 MB. Choose a smaller one or compress it.',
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
      errors.fullName = 'Type your full name (at least 2 letters).';
    }

    if (!email.trim()) {
      errors.email = 'Type your email address.';
    } else if (!isEmailValid) {
      errors.email = 'Add the missing part, like name@hospital.org.';
    }

    if (!phone.trim()) {
      errors.phone = 'Type your phone number.';
    } else if (!isPhoneValid) {
      errors.phone = 'Use 7 to 20 digits. You may add +, spaces, dashes or brackets.';
    }

    if (!password) {
      errors.password = 'Create a password.';
    } else if (!isPasswordValid) {
      errors.password =
        'Use at least 8 characters with uppercase, lowercase, a number, and a special character.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Type the same password again.';
    } else if (!isConfirmValid) {
      errors.confirmPassword = 'The two passwords differ. Type the same one in both boxes.';
    }

    if (role === 'PATIENT') {
      if (!dateOfBirth) {
        errors.dateOfBirth = 'Choose your date of birth.';
      } else if (!isDobValid) {
        errors.dateOfBirth = 'Choose a date before today.';
      }
    }

    if (role === 'DOCTOR') {
      if (!registrationNumber.trim()) errors.registrationNumber = 'Type the licence number shown on your certificate.';
      if (!specialisation.trim()) errors.specialisation = 'Choose your specialisation from the list.';
      if (!qualification.trim()) errors.qualification = 'Type your qualification, such as MBBS.';
      if (!organisation.trim()) errors.organisation = 'Type the name of your hospital or clinic.';
      if (!certificate) errors.certificate = 'Choose a JPG or PNG photo of your certificate.';
    }

    if (role === 'SAFETY_OFFICER') {
      if (!registrationNumber.trim()) errors.registrationNumber = 'Type your employee ID.';
      if (!organisation.trim()) errors.organisation = 'Type the name of your organisation.';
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
        qualification: role === 'DOCTOR' ? qualification : undefined,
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
        <h2 className="sc-auth-section-heading"><span className="sc-step">Step 1 of 3</span>I am registering as</h2>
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
        <h2 className="sc-auth-section-heading"><span className="sc-step">Step 2 of 3</span>Your details</h2>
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
                  autoComplete="email"
                  disabled={isSubmitting}
                />
                {isEmailValid && <span className="sc-input-valid-mark" aria-hidden="true">✓</span>}
              </div>
            </FormField>

            <FormField id="reg-phone" hint="Example: +91 98765 43210" label="Phone number" required error={fieldErrors.phone}>
              <div className="sc-input-status-wrap">
                <Input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearFieldError('phone');
                  }}
                  autoComplete="tel"
                  disabled={isSubmitting}
                />
                {isPhoneValid && <span className="sc-input-valid-mark" aria-hidden="true">✓</span>}
              </div>
            </FormField>
          </div>

          <div className="sc-form-grid-2">
            <FormField id="reg-password" hint="8 or more, with A-Z, a-z, a number and a symbol" label="Password" required error={fieldErrors.password}>
              <PasswordInput
                id="reg-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError('password');
                }}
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
                autoComplete="new-password"
                disabled={isSubmitting}
              />
            </FormField>
          </div>
        </div>
      </div>

      <hr className="sc-auth-divider" />

      <div>
        <h2 className="sc-auth-section-heading"><span className="sc-step">Step 3 of 3</span>{ROLE_SECTION_TITLES[role]}</h2>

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
                id="reg-doc-number" hint="Example: MED-1002"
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
                  disabled={isSubmitting}
                />
              </FormField>

              <SpecialisationField
                id="reg-doc-specialisation"
                required
                value={specialisation}
                onChange={(value) => {
                  setSpecialisation(value);
                  clearFieldError('specialisation');
                }}
                error={fieldErrors.specialisation}
                disabled={isSubmitting}
              />
            </div>

            <div className="sc-form-grid-2">
              <FormField
                id="reg-doc-qualification" hint="Example: MBBS, MD"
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

        {role === 'SAFETY_OFFICER' && (
          <div className="sc-form-grid-2">
            <FormField
              id="reg-so-id" hint="Example: RSO-8841"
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
                disabled={isSubmitting}
              />
            </FormField>
          </div>
        )}
      </div>

      <Button type="submit" variant="primary" size="lg" fullWidth loading={isSubmitting}>
        {isSubmitting
          ? role === 'PATIENT'
            ? 'Creating account...'
            : 'Sending for 3-admin approval...'
          : role === 'PATIENT'
            ? 'Create account'
            : 'Send for 3-admin approval'}
      </Button>
    </form>
  );
}
