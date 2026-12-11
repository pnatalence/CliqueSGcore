import React, { useId } from 'react';
import { Check, Minus } from 'lucide-react';

export interface CheckboxProps {
  label: string;
  description?: string;
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  error?: string;
  onChange: (checked: boolean) => void;
  id?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  label,
  description,
  checked,
  indeterminate = false,
  disabled = false,
  error,
  onChange,
  id,
}) => {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={checkboxId}
        className={[
          'inline-flex items-start gap-3 select-none min-h-10 py-1',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        ].join(' ')}
      >
        <span className="relative inline-flex items-center justify-center w-6 h-6 mt-0.5 shrink-0">
          <input
            id={checkboxId}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={(e) => onChange(e.target.checked)}
            className={[
              'peer absolute inset-0 w-full h-full opacity-0 m-0 z-10',
              disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            ].join(' ')}
          />
          <span
            aria-hidden="true"
            className={[
              'pointer-events-none w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors duration-150',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-[#0B57D0] peer-focus-visible:ring-offset-2',
              checked || indeterminate
                ? 'bg-[#0B57D0] border-[#0B57D0] text-white'
                : 'bg-white border-[#747775]',
            ].join(' ')}
          >
            {indeterminate ? (
              <Minus className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
            ) : checked ? (
              <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
            ) : null}
          </span>
        </span>
        <span className="flex flex-col">
          <span className="text-sm font-medium text-[#1F1F1F]">{label}</span>
          {description && (
            <span className="text-xs text-[#444746] leading-relaxed">{description}</span>
          )}
        </span>
      </label>
      {error && (
        <p role="alert" className="text-xs text-[#B3261E] pl-9">
          {error}
        </p>
      )}
    </div>
  );
};
