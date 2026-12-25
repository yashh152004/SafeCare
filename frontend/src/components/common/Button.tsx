import type { ButtonHTMLAttributes } from 'react';
import { classNames } from '@/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'subtle' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classNames(
        'sc-btn',
        `sc-btn--${variant}`,
        size !== 'md' && `sc-btn--${size}`,
        fullWidth && 'sc-btn--full',
        className
      )}
      {...props}
    />
  );
}
