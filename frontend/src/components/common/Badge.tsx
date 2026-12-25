import type { ReactNode } from 'react';
import { classNames } from '@/utils';

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return <span className={classNames('sc-badge', `sc-badge--${variant}`, className)}>{children}</span>;
}
