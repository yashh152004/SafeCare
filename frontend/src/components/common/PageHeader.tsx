import type { ReactNode } from 'react';
import { Badge } from './Badge';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  phaseLabel?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, phaseLabel, actions }: PageHeaderProps) {
  return (
    <div className="sc-page-header">
      <div>
        <div className="sc-row">
          <h1 className="sc-page-header__title">{title}</h1>
          {phaseLabel && <Badge variant="info">{phaseLabel}</Badge>}
        </div>
        {subtitle && <p className="sc-page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="sc-row">{actions}</div>}
    </div>
  );
}
