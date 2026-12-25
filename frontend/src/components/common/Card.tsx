import type { ReactNode } from 'react';
import { classNames } from '@/utils';

export interface CardProps {
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Card({
  title,
  subtitle,
  headerAction,
  footer,
  children,
  className,
}: CardProps) {
  return (
    <section className={classNames('sc-card', className)}>
      {(title || subtitle || headerAction) && (
        <header className="sc-card__header">
          <div>
            {title && <h2 className="sc-card__title">{title}</h2>}
            {subtitle && <p className="sc-card__subtitle">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </header>
      )}
      <div className="sc-card__body">{children}</div>
      {footer && <footer className="sc-card__footer">{footer}</footer>}
    </section>
  );
}
