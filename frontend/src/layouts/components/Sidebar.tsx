import { Link, NavLink } from 'react-router-dom';
import { BrandShieldIcon, CloseIcon, NavIcon } from '@/components/common';
import { ROLE_HOME_ROUTE, ROLE_METADATA } from '@/constants';
import type { NavigationItem, UserRole } from '@/types';
import { classNames } from '@/utils';

export interface SidebarProps {
  role: UserRole;
  items: NavigationItem[];
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Single reusable sidebar for all authenticated roles.
 * Driven exclusively by role navigation configurations from dashboards/navigationRegistry.ts.
 */
export function Sidebar({ role, items, isOpen, onClose }: SidebarProps) {
  const roleMeta = ROLE_METADATA[role];

  return (
    <>
      <div
        className={classNames('sc-sidebar-backdrop', isOpen && 'sc-sidebar-backdrop--visible')}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={classNames('sc-sidebar', isOpen && 'sc-sidebar--open')}
        aria-label="Primary role navigation"
      >
        <div className="sc-sidebar__brand">
          <Link to={ROLE_HOME_ROUTE[role]} className="sc-sidebar__brand-link" onClick={onClose}>
            <BrandShieldIcon size={26} />
            <span>SafeCare Space</span>
          </Link>
          <button
            type="button"
            className="sc-sidebar__close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="sc-sidebar__role-strip">
          <span>Workspace</span>
          <span className="sc-sidebar__role-label">{roleMeta.label}</span>
        </div>

        <nav className="sc-sidebar__nav">
          {items.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              end
              onClick={onClose}
              className={({ isActive }) =>
                classNames('sc-sidebar__link', isActive && 'sc-sidebar__link--active')
              }
            >
              <span className="sc-sidebar__link-main">
                <NavIcon name={item.icon} size={17} />
                <span>{item.label}</span>
              </span>
              {item.phaseTag && <span className="sc-sidebar__phase">{item.phaseTag}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sc-sidebar__footer">
          <div>SafeCare Space v0.1</div>
          <div>Phase 1 Foundation Shell</div>
        </div>
      </aside>
    </>
  );
}
