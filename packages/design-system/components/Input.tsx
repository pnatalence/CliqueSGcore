import React, { useId, useState } from 'react';
import { HelpCircle, AlertCircle } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  fieldExplanation?: string;
  error?: string;
  leadingIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  helperText,
  fieldExplanation,
  error,
  leadingIcon,
  required,
  id,
  className = '',
  ...rest
}) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const explanationId = `${inputId}-explanation`;
  const [showExplanation, setShowExplanation] = useState(false);

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[#1F1F1F] flex items-center gap-1"
        >
          <span>{label}</span>
          {required && (
            <span className="text-[#B3261E]" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {fieldExplanation && (
          <button
            type="button"
            onClick={() => setShowExplanation((prev) => !prev)}
            aria-expanded={showExplanation}
            aria-controls={explanationId}
            aria-label={`Explicação do campo ${label}`}
            className={[
              'inline-flex items-center gap-1 text-xs font-medium rounded-full px-2 py-0.5 transition-colors cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]',
              showExplanation
                ? 'bg-[#D3E3FD] text-[#041E49]'
                : 'text-[#0B57D0] hover:bg-[#E8F0FE]',
            ].join(' ')}
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Ajuda</span>
          </button>
        )}
      </div>

      {showExplanation && fieldExplanation && (
        <div
          id={explanationId}
          className="rounded-xl bg-[#E8F0FE] text-[#041E49] px-3 py-2 text-xs leading-relaxed border border-[#D3E3FD]"
        >
          {fieldExplanation}
        </div>
      )}

      <div className="relative flex items-center">
        {leadingIcon && (
          <span
            className="pointer-events-none absolute left-3.5 text-[#444746] inline-flex items-center"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error || helperText ? helperId : undefined}
          className={[
            'w-full h-11 rounded-xl bg-white text-sm text-[#1F1F1F] placeholder:text-[#747775]',
            'border transition-[border-color,box-shadow,background-color] duration-150',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]/30',
            'disabled:bg-[#F3F6FC] disabled:text-[#747775] disabled:cursor-not-allowed',
            leadingIcon ? 'pl-10 pr-3.5' : 'px-3.5',
            error
              ? 'border-[#B3261E] focus-visible:border-[#B3261E] focus-visible:ring-[#B3261E]/25'
              : 'border-[#C4C7C5] hover:border-[#747775] focus-visible:border-[#0B57D0]',
          ].join(' ')}
          {...rest}
        />
      </div>

      {error ? (
        <p id={helperId} role="alert" className="flex items-center gap-1.5 text-xs text-[#B3261E]">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : (
        helperText && (
          <p id={helperId} className="text-xs text-[#444746]">
            {helperText}
          </p>
        )
      )}
    </div>
  );
};
