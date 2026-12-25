import type { PublicRegistrableRole } from '@/types';
import { classNames } from '@/utils';
import './auth.css';

interface RoleOptionItem {
  role: PublicRegistrableRole;
  label: string;
  hint: string;
}

/**
 * Only non-admin roles are selectable in public registration.
 * Administrator accounts are provisioned exclusively through a controlled setup process.
 */
const PUBLIC_ROLE_OPTIONS: RoleOptionItem[] = [
  { role: 'PATIENT', label: 'Patient', hint: 'Personal care & records' },
  { role: 'DOCTOR', label: 'Doctor', hint: 'Clinical care & records' },
  { role: 'NURSE', label: 'Nurse', hint: 'Assigned patient care' },
  { role: 'SAFETY_OFFICER', label: 'Safety Officer', hint: 'Radiation monitoring' },
  { role: 'ASTRONAUT', label: 'Astronaut', hint: 'Career radiation log' },
];

export interface RoleSelectorProps {
  value: PublicRegistrableRole;
  onChange: (role: PublicRegistrableRole) => void;
  disabled?: boolean;
}

export function RoleSelector({ value, onChange, disabled }: RoleSelectorProps) {
  return (
    <div className="sc-role-grid" role="radiogroup" aria-label="Account role">
      {PUBLIC_ROLE_OPTIONS.map((option) => {
        const selected = option.role === value;
        return (
          <button
            key={option.role}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(option.role)}
            className={classNames(
              'sc-role-option',
              selected && 'sc-role-option--selected'
            )}
          >
            <span className="sc-role-option__title">{option.label}</span>
            <span className="sc-role-option__hint">{option.hint}</span>
          </button>
        );
      })}
    </div>
  );
}
