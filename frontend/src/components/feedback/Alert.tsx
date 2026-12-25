import type { ReactNode } from 'react';
import { classNames } from '@/utils';

export type AlertVariant = 'info' | 'warning' | 'danger' | 'success';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Alert({ variant = 'info', title, children, className }: AlertProps) {
  return (
    <div className={classNames('sc-alert', `sc-alert--${variant}`, className)} role="status">
      <div>
        {title && <div className="sc-alert__title">{title}</div>}
        <div>{children}</div>
      </div>
    </div>
  );
}
