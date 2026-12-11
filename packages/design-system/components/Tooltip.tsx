import React, { useId, useState } from 'react';

export interface TooltipProps {
  content: string;
  children: React.ReactElement;
  position?: 'top' | 'bottom';
  align?: 'center' | 'end';
}

/**
 * Tooltip contextual acessível em rato, teclado (focus) e ecrãs táteis.
 */
export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = 'top',
  align = 'center',
}) => {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onTouchStart={() => setVisible((prev) => !prev)}
    >
      {React.cloneElement(children, {
        'aria-describedby': visible ? tooltipId : undefined,
      } as Record<string, unknown>)}
      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          className={[
            'pointer-events-none absolute z-50 px-3 py-1.5',
            'rounded-lg bg-[#1F1F1F] text-white text-xs font-medium whitespace-nowrap shadow-md',
            'transition-opacity duration-150',
            align === 'end' ? 'right-0' : 'left-1/2 -translate-x-1/2',
            position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
          ].join(' ')}
        >
          {content}
        </span>
      )}
    </span>
  );
};
