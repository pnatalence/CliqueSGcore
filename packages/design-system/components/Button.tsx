import React from 'react';
import { Check, AlertCircle, Loader2 } from 'lucide-react';

export type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonFeedbackState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  state?: ButtonFeedbackState;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  filled:
    'bg-[#0B57D0] text-white hover:bg-[#0842A0] active:bg-[#062E6F] shadow-sm hover:shadow border border-transparent',
  tonal:
    'bg-[#D3E3FD] text-[#041E49] hover:bg-[#C2D7FA] active:bg-[#B1CCFA] shadow-xs border border-transparent',
  outlined:
    'bg-white text-[#0B57D0] border border-[#C4C7C5] hover:bg-[#F3F6FC] active:bg-[#E8F0FE]',
  text: 'bg-transparent text-[#0B57D0] hover:bg-[#E8F0FE] active:bg-[#D3E3FD] border border-transparent',
  danger:
    'bg-[#B3261E] text-white hover:bg-[#8C1D18] active:bg-[#6E1410] shadow-sm border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-xs gap-1.5',
  md: 'h-10 px-5 text-sm gap-2',
  lg: 'h-11 px-6 text-sm gap-2.5',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'filled',
  size = 'md',
  state = 'idle',
  leadingIcon,
  trailingIcon,
  fullWidth = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const isDisabled = disabled || state === 'loading';

  const stateOverrideClasses =
    state === 'success'
      ? 'bg-[#137333] text-white hover:bg-[#137333] border-transparent'
      : state === 'error'
        ? 'bg-[#B3261E] text-white hover:bg-[#B3261E] border-transparent'
        : VARIANT_CLASSES[variant];

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={state === 'loading' || undefined}
      className={[
        'inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap shrink-0',
        'transition-[background-color,box-shadow,transform,opacity] duration-150 ease-[cubic-bezier(0.2,0,0,1)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0] focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none',
        'active:scale-[0.985]',
        SIZE_CLASSES[size],
        stateOverrideClasses,
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {state === 'loading' ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : state === 'success' ? (
        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : state === 'error' ? (
        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : (
        leadingIcon && <span className="inline-flex items-center shrink-0">{leadingIcon}</span>
      )}
      <span>{children}</span>
      {trailingIcon && state === 'idle' && (
        <span className="inline-flex items-center shrink-0">{trailingIcon}</span>
      )}
    </button>
  );
};
