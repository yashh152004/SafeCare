import { useState, type InputHTMLAttributes } from 'react';
import { Input } from '@/components/forms';
import './auth.css';

export interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  showStrengthChecklist?: boolean;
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
  value = '',
  disabled,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const checks = evaluatePasswordStrength(String(value));

  return (
    <div>
      <div className="sc-password-wrap">
        <Input
          {...props}
          type={visible ? 'text' : 'password'}
          value={value}
          disabled={disabled}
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

      {showStrengthChecklist && (
        <div className="sc-password-rules" aria-live="polite">
          <span className={`sc-password-rule ${checks.minLength ? 'sc-password-rule--met' : ''}`}>
            {checks.minLength ? '✓' : '•'} 8+ characters
          </span>
          <span className={`sc-password-rule ${checks.hasUpper ? 'sc-password-rule--met' : ''}`}>
            {checks.hasUpper ? '✓' : '•'} Uppercase letter
          </span>
          <span className={`sc-password-rule ${checks.hasLower ? 'sc-password-rule--met' : ''}`}>
            {checks.hasLower ? '✓' : '•'} Lowercase letter
          </span>
          <span className={`sc-password-rule ${checks.hasDigit ? 'sc-password-rule--met' : ''}`}>
            {checks.hasDigit ? '✓' : '•'} Number (0–9)
          </span>
          <span className={`sc-password-rule ${checks.hasSpecial ? 'sc-password-rule--met' : ''}`}>
            {checks.hasSpecial ? '✓' : '•'} Special character
          </span>
        </div>
      )}
    </div>
  );
}
