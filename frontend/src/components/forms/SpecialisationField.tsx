import { useState } from 'react';
import { OTHER, SPECIALISATIONS } from '@/constants/specialisations';
import { FormField } from './FormField';
import { Input } from './Input';
import { Select } from './Select';

export interface SpecialisationFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
  disabled?: boolean;
}

/** Dropdown of specialisations. Choosing "Other" opens a box to type one that is not listed. */
export function SpecialisationField({
  id,
  value,
  onChange,
  required,
  error,
  disabled,
}: SpecialisationFieldProps) {
  const [choseOther, setChoseOther] = useState(false);
  const listed = SPECIALISATIONS.find((item) => item.toLowerCase() === value.trim().toLowerCase());
  const isOther = choseOther || (value !== '' && !listed);

  return (
    <>
      <FormField
        id={id}
        label="Specialisation"
        required={required}
        error={isOther ? undefined : error}
      >
        <Select
          id={id}
          value={isOther ? OTHER : (listed ?? '')}
          onChange={(e) => {
            const other = e.target.value === OTHER;
            setChoseOther(other);
            onChange(other ? '' : e.target.value);
          }}
          placeholder="Choose a specialisation"
          options={[...SPECIALISATIONS, OTHER].map((item) => ({ value: item, label: item }))}
          disabled={disabled}
        />
      </FormField>
      {isOther && (
        <FormField id={`${id}-other`} label="Your specialisation" required={required} error={error}>
          <Input
            id={`${id}-other`}
            maxLength={120}
            value={value}
            onChange={(e) => {
              setChoseOther(true);
              onChange(e.target.value);
            }}
            disabled={disabled}
          />
        </FormField>
      )}
    </>
  );
}
