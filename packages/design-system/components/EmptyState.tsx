import React from 'react';
import { Inbox } from 'lucide-react';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-[20px] bg-[#F8FAFD] border border-dashed border-[#C4C7C5]">
    <div className="w-12 h-12 rounded-2xl bg-[#D3E3FD] text-[#041E49] flex items-center justify-center mb-4">
      {icon ?? <Inbox className="w-6 h-6" aria-hidden="true" />}
    </div>
    <h3 className="text-base font-semibold text-[#1F1F1F] mb-1">{title}</h3>
    <p className="text-sm text-[#444746] max-w-md mb-5 leading-relaxed">{description}</p>
    {action && <div>{action}</div>}
  </div>
);
