import React from 'react';
import { Check, X } from 'lucide-react';
import { Tooltip } from './Tooltip';

export interface SwitchProps {
  checked: boolean;
  onChange: (nextChecked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  disabledReason?: string;
  showContextualHint?: boolean;
}

/**
 * Interruptor Material Design 3 com microinteração contextual explícita:
 * «Clique para ativar» / «Clique para desativar» acessível por cursor, foco e toque.
 */
export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  disabledReason,
  showContextualHint = true,
}) => {
  const hintText = disabled
    ? disabledReason ?? 'Controlo indisponível neste estado'
    : checked
      ? 'Clique para desativar'
      : 'Clique para ativar';

  const switchButton = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`${label} — ${hintText}`}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={[
        'relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 p-0.5',
        'transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0] focus-visible:ring-offset-2',
        disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer',
        checked
          ? 'bg-[#0B57D0] border-[#0B57D0]'
          : 'bg-[#E1E5EC] border-[#747775]',
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className={[
          'pointer-events-none inline-flex items-center justify-center rounded-full transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]',
          checked
            ? 'h-6 w-6 translate-x-6 bg-white text-[#0B57D0]'
            : 'h-5 w-5 translate-x-0.5 bg-[#444746] text-white',
        ].join(' ')}
      >
        {checked ? (
          <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
        ) : (
          <X className="w-3 h-3 stroke-[2.2]" aria-hidden="true" />
        )}
      </span>
    </button>
  );

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-sm font-medium text-[#1F1F1F]">{label}</div>
        {description && <div className="text-xs text-[#444746]">{description}</div>}
        {showContextualHint && (
          <div className="text-[11px] text-[#0B57D0] mt-0.5 sm:hidden">{hintText}</div>
        )}
      </div>
      {showContextualHint ? (
        <Tooltip content={hintText} align="end">
          {switchButton}
        </Tooltip>
      ) : (
        switchButton
      )}
    </div>
  );
};
