import { Link, NavLink } from 'react-router-dom';
import {
  BrandShieldIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  NavIcon,
} from '@/components/common';
import { ROLE_HOME_ROUTE, ROLE_METADATA } from '@/constants';
import type { NavigationItem, UserRole } from '@/types';
import { classNames } from '@/utils';

export interface SidebarProps {
  role: UserRole;
  items: NavigationItem[];
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

/**
 * Single reusable sidebar for all six authenticated roles.
 * Navigation items are strictly generated from the central role navigation config.
 */
export function Sidebar({
  role,
  items,
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
}: SidebarProps) {
  const roleMeta = ROLE_METADATA[role];

  return (
    <>
      <div
        className={classNames('sc-sidebar-backdrop', isOpen && 'sc-sidebar-backdrop--visible')}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={classNames(
          'sc-sidebar',
          isOpen && 'sc-sidebar--open',
          isCollapsed && 'sc-sidebar--collapsed'
        )}
        aria-label="Primary role navigation"
      >
        <div className="sc-sidebar__brand">
          <Link
            to={ROLE_HOME_ROUTE[role]}
            className="sc-sidebar__brand-link"
            onClick={onClose}
            title="SafeCare Space"
          >
            <BrandShieldIcon size={26} />
            {!isCollapsed && <span>SafeCare Space</span>}
          </Link>

          <button
            type="button"
            className="sc-sidebar__collapse-btn"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRightIcon size={15} /> : <ChevronLeftIcon size={15} />}
          </button>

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
          <span>Role Workspace</span>
          <span className="sc-sidebar__role-label">{roleMeta.label}</span>
        </div>

        <nav className="sc-sidebar__nav">
          {items.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              end
              onClick={onClose}
              title={isCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                classNames('sc-sidebar__link', isActive && 'sc-sidebar__link--active')
              }
            >
              <span className="sc-sidebar__link-main">
                <NavIcon name={item.icon} size={17} />
                {!isCollapsed && <span>{item.label}</span>}
              </span>
              {!isCollapsed && item.phaseTag && (
                <span className="sc-sidebar__phase">{item.phaseTag}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sc-sidebar__footer">
          <div>SafeCare Space</div>
          <div>RBAC Protected Workspace</div>
        </div>
      </aside>
    </>
  );
}
