import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { StatusTone } from './Badge';

export interface AlertBannerProps {
  tone?: StatusTone;
  title: string;
  description?: string;
  action?: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const BANNER_TONE: Record<StatusTone, string> = {
  info: 'bg-[#E8F0FE] border-[#C2D7FA] text-[#041E49]',
  success: 'bg-[#E6F4EA] border-[#B7DFC2] text-[#0D5324]',
  warning: 'bg-[#FEF7E0] border-[#F6DDA0] text-[#6B3F00]',
  error: 'bg-[#FCE8E6] border-[#F2C3BE] text-[#8C1D18]',
  neutral: 'bg-[#F3F6FC] border-[#DDE3EA] text-[#1F1F1F]',
};

const BANNER_ICON: Record<StatusTone, React.ReactNode> = {
  info: <Info className="w-5 h-5 shrink-0 text-[#0B57D0]" aria-hidden="true" />,
  success: <CheckCircle2 className="w-5 h-5 shrink-0 text-[#137333]" aria-hidden="true" />,
  warning: <AlertTriangle className="w-5 h-5 shrink-0 text-[#9A5B00]" aria-hidden="true" />,
  error: <XCircle className="w-5 h-5 shrink-0 text-[#B3261E]" aria-hidden="true" />,
  neutral: <Info className="w-5 h-5 shrink-0 text-[#444746]" aria-hidden="true" />,
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  tone = 'info',
  title,
  description,
  action,
  onDismiss,
  className = '',
}) => (
  <div
    role={tone === 'error' ? 'alert' : 'status'}
    className={[
      'rounded-[20px] border px-4 py-3.5 flex items-start gap-3',
      BANNER_TONE[tone],
      className,
    ].join(' ')}
  >
    <div className="mt-0.5">{BANNER_ICON[tone]}</div>
    <div className="flex-1 min-w-0">
      <div className="text-sm font-semibold">{title}</div>
      {description && <p className="text-xs mt-0.5 leading-relaxed opacity-90">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
    {onDismiss && (
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dispensar aviso"
        className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-black/5 cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    )}
  </div>
);

export interface ToastMessage {
  id: string;
  tone: StatusTone;
  title: string;
  description?: string;
}

export const ToastStack: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)]"
    >
      {toasts.map((toast) => (
        <AlertBanner
          key={toast.id}
          tone={toast.tone}
          title={toast.title}
          description={toast.description}
          onDismiss={() => onDismiss(toast.id)}
          className="shadow-lg"
        />
      ))}
    </div>
  );
};
