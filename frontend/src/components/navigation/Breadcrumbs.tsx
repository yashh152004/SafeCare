import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import type { BreadcrumbItem } from '@/types';

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav className="sc-breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <Fragment key={`${item.label}-${index}`}>
            {index > 0 && <span className="sc-breadcrumbs__sep">/</span>}
            {isLast || !item.path ? (
              <span className="sc-breadcrumbs__current">{item.label}</span>
            ) : (
              <Link to={item.path}>{item.label}</Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
