import React from 'react';

export type CardVariant = 'outlined' | 'elevated' | 'tonal';

export interface CardProps {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  outlined: 'bg-white border border-[#DDE3EA]',
  elevated: 'bg-white border border-[#E8EDF4] shadow-[0_1px_3px_rgba(11,87,208,0.06),0_4px_12px_rgba(15,23,42,0.04)]',
  tonal: 'bg-[#F0F4F9] border border-[#E1E8F2]',
};

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-7',
};

export const Card: React.FC<CardProps> = ({
  variant = 'outlined',
  padding = 'md',
  className = '',
  children,
}) => (
  <section
    className={[
      'rounded-[20px] transition-[border-color,box-shadow] duration-150',
      VARIANT_CLASSES[variant],
      PADDING_CLASSES[padding],
      className,
    ].join(' ')}
  >
    {children}
  </section>
);
