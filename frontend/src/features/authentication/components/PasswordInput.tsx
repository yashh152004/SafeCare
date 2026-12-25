import { useState, type InputHTMLAttributes, type KeyboardEvent } from 'react';
import { Input } from '@/components/forms';
import './auth.css';

export interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  showStrengthChecklist?: boolean;
  detectCapsLock?: boolean;
  value?: string;
}

export function evaluatePasswordStrength(password: string) {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasDigit: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9\s]/.test(password),
  };
}

export function isStrongPassword(password: string): boolean {
  const checks = evaluatePasswordStrength(password);
  return (
    checks.minLength &&
    checks.hasUpper &&
    checks.hasLower &&
    checks.hasDigit &&
    checks.hasSpecial
  );
}

export function PasswordInput({
  showStrengthChecklist = false,
  detectCapsLock = true,
  value = '',
  disabled,
  onKeyUp,
  onKeyDown,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const strValue = String(value);
  const checks = evaluatePasswordStrength(strValue);

  const metCount = [
    checks.minLength,
    checks.hasUpper,
    checks.hasLower,
    checks.hasDigit,
    checks.hasSpecial,
  ].filter(Boolean).length;

  const filledSegments =
    strValue.length === 0 ? 0 : metCount <= 2 ? 1 : metCount === 3 ? 2 : metCount === 4 ? 3 : 4;
  const toneClass =
    filledSegments <= 1
      ? 'sc-strength-bar__seg--weak'
      : filledSegments <= 3
        ? 'sc-strength-bar__seg--fair'
        : 'sc-strength-bar__seg--strong';

  const handleKeyEvent = (event: KeyboardEvent<HTMLInputElement>) => {
    if (detectCapsLock && typeof event.getModifierState === 'function') {
      setCapsLockOn(event.getModifierState('CapsLock'));
    }
  };

  return (
    <div>
      <div className="sc-password-wrap">
        <Input
          {...props}
          type={visible ? 'text' : 'password'}
          value={value}
          disabled={disabled}
          onKeyDown={(e) => {
            handleKeyEvent(e);
            onKeyDown?.(e);
          }}
          onKeyUp={(e) => {
            handleKeyEvent(e);
            onKeyUp?.(e);
          }}
        />
        <button
          type="button"
          className="sc-password-toggle"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>

      {capsLockOn && (
        <div className="sc-caps-notice" role="status">
          Caps Lock is on
        </div>
      )}

      {showStrengthChecklist && strValue.length > 0 && (
        <div aria-live="polite">
          <div className="sc-strength-bar" aria-hidden="true">
            {[1, 2, 3, 4].map((seg) => (
              <div
                key={seg}
                className={`sc-strength-bar__seg ${seg <= filledSegments ? toneClass : ''}`}
              />
            ))}
          </div>
          <div className="sc-strength-chips">
            <span className={`sc-strength-chip ${checks.minLength ? 'sc-strength-chip--met' : ''}`}>
              {checks.minLength ? '✓ ' : ''}8+ chars
            </span>
            <span className={`sc-strength-chip ${checks.hasUpper ? 'sc-strength-chip--met' : ''}`}>
              {checks.hasUpper ? '✓ ' : ''}A–Z
            </span>
            <span className={`sc-strength-chip ${checks.hasLower ? 'sc-strength-chip--met' : ''}`}>
              {checks.hasLower ? '✓ ' : ''}a–z
            </span>
            <span className={`sc-strength-chip ${checks.hasDigit ? 'sc-strength-chip--met' : ''}`}>
              {checks.hasDigit ? '✓ ' : ''}0–9
            </span>
            <span className={`sc-strength-chip ${checks.hasSpecial ? 'sc-strength-chip--met' : ''}`}>
              {checks.hasSpecial ? '✓ ' : ''}Symbol
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
