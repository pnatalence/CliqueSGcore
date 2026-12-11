import React from 'react';

export interface LoadingStateProps {
  label?: string;
  rows?: number;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  label = 'A carregar dados...',
  rows = 4,
}) => (
  <div role="status" aria-live="polite" className="space-y-3 py-4">
    <div className="h-1 w-full overflow-hidden rounded-full bg-[#D3E3FD]">
      <div className="h-full w-1/3 rounded-full bg-[#0B57D0] animate-pulse" />
    </div>
    <p className="text-xs font-medium text-[#444746]">{label}</p>
    <div className="space-y-2.5 pt-1">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-11 w-full rounded-xl bg-[#EEF2F7] animate-pulse"
          aria-hidden="true"
        />
      ))}
    </div>
  </div>
);
