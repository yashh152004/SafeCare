import type { SVGProps } from 'react';
import type { NavIconName } from '@/types';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function SvgIcon({ size = 18, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function BrandShieldIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M25.5 6.5C17.2 6.8 10.4 10.6 7.5 18.8C6.9 20.5 6.7 22.1 6.7 23.8C8.4 23.8 10.1 23.6 11.8 23C20 20.1 24.7 14.3 25.5 6.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M7 24.5C11.5 20 16.5 15.5 22 11.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M15.5 13V18.5M12.75 15.75H18.25"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NavIcon({ name, size = 18 }: { name: NavIconName; size?: number }) {
  switch (name) {
    case 'dashboard':
      return (
        <SvgIcon size={size}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
        </SvgIcon>
      );
    case 'users':
      return (
        <SvgIcon size={size}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </SvgIcon>
      );
    case 'profile':
      return (
        <SvgIcon size={size}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
        </SvgIcon>
      );
    case 'approvals':
      return (
        <SvgIcon size={size}>
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </SvgIcon>
      );
    case 'history':
      return (
        <SvgIcon size={size}>
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14" />
        </SvgIcon>
      );
    case 'certificate':
      return (
        <SvgIcon size={size}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="M9 15l2 2 4-4" />
        </SvgIcon>
      );
    case 'activity':
      return (
        <SvgIcon size={size}>
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </SvgIcon>
      );
    case 'doctors':
      return (
        <SvgIcon size={size}>
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </SvgIcon>
      );
    case 'connections':
      return (
        <SvgIcon size={size}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </SvgIcon>
      );
    case 'records':
      return (
        <SvgIcon size={size}>
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <rect x="8" y="2" width="8" height="4" rx="1" />
          <line x1="9" y1="12" x2="15" y2="12" />
          <line x1="9" y1="16" x2="13" y2="16" />
        </SvgIcon>
      );
    case 'patients':
      return (
        <SvgIcon size={size}>
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </SvgIcon>
      );
    case 'radiation':
      return (
        <SvgIcon size={size}>
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 2a10 10 0 0 0-8.66 5l4.33 2.5A5 5 0 0 1 12 7V2z" />
          <path d="M20.66 7A10 10 0 0 0 12 2v5a5 5 0 0 1 4.33 2.5L20.66 7z" />
          <path d="M12 22a10 10 0 0 0 8.66-5l-4.33-2.5A5 5 0 0 1 12 17v5z" />
        </SvgIcon>
      );
    case 'summary':
      return (
        <SvgIcon size={size}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </SvgIcon>
      );
    case 'shield':
    default:
      return (
        <SvgIcon size={size}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </SvgIcon>
      );
  }
}

export function BellIcon({ size = 18 }: { size?: number }) {
  return (
    <SvgIcon size={size}>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </SvgIcon>
  );
}

export function LogoutIcon({ size = 16 }: { size?: number }) {
  return (
    <SvgIcon size={size}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </SvgIcon>
  );
}

export function MenuIcon({ size = 20 }: { size?: number }) {
  return (
    <SvgIcon size={size}>
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </SvgIcon>
  );
}

export function CloseIcon({ size = 18 }: { size?: number }) {
  return (
    <SvgIcon size={size}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </SvgIcon>
  );
}

export function ChevronLeftIcon({ size = 16 }: { size?: number }) {
  return (
    <SvgIcon size={size}>
      <polyline points="15 18 9 12 15 6" />
    </SvgIcon>
  );
}

export function ChevronRightIcon({ size = 16 }: { size?: number }) {
  return (
    <SvgIcon size={size}>
      <polyline points="9 18 15 12 9 6" />
    </SvgIcon>
  );
}
