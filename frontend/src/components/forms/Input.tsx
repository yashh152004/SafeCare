import type { InputHTMLAttributes } from 'react';
import { classNames } from '@/utils';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, ...props }: InputProps) {
  return <input className={classNames('sc-input', className)} {...props} />;
}
