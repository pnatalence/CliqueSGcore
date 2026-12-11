import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  MinusCircle,
  XCircle,
} from 'lucide-react';

export type StatusTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

export interface BadgeProps {
  label: string;
  tone?: StatusTone;
  icon?: React.ReactNode;
  className?: string;
}

const TONE_STYLES: Record<StatusTone, string> = {
  success: 'bg-[#E6F4EA] text-[#137333]',
  warning: 'bg-[#FEF7E0] text-[#9A5B00]',
  error: 'bg-[#FCE8E6] text-[#B3261E]',
  info: 'bg-[#E8F0FE] text-[#0B57D0]',
  neutral: 'bg-[#EFF2F5] text-[#444746]',
};

const DEFAULT_ICONS: Record<StatusTone, React.ReactNode> = {
  success: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  warning: <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  error: <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  info: <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  neutral: <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
};

/**
 * Indicador semântico Material Design 3.
 * Combina sempre cor + ícone vetorial + texto explícito (nunca apenas cor).
 */
export const Badge: React.FC<BadgeProps> = ({
  label,
  tone = 'neutral',
  icon,
  className = '',
}) => (
  <span
    className={[
      'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0',
      TONE_STYLES[tone],
      className,
    ].join(' ')}
  >
    {icon ?? DEFAULT_ICONS[tone]}
    <span>{label}</span>
  </span>
);

export const PendingBadge: React.FC<{ label: string }> = ({ label }) => (
  <Badge
    label={label}
    tone="warning"
    icon={<Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
  />
);

/**
 * Linha de metadados limpa sem caixas/cápsulas, usando separadores tipográficos (·).
 */
export const MetadataLine: React.FC<{ items: string[]; className?: string }> = ({
  items,
  className = '',
}) => {
  const filtered = items.filter(Boolean);
  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#444746] ${className}`}
    >
      {filtered.map((item, idx) => (
        <React.Fragment key={`${item}-${idx}`}>
          {idx > 0 && <span aria-hidden="true">·</span>}
          <span>{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
};
