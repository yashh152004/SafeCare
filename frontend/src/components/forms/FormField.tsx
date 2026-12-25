import type { ReactNode } from 'react';

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export function FormField({ id, label, required, hint, error, children }: FormFieldProps) {
  return (
    <div className="sc-field">
      <label className="sc-field__label" htmlFor={id}>
        {label}
        {required && <span className="sc-field__required">*</span>}
      </label>
      {children}
      {error ? (
        <span className="sc-field__error" role="alert">
          {error}
        </span>
      ) : (
        hint && <span className="sc-field__hint">{hint}</span>
      )}
    </div>
  );
}
