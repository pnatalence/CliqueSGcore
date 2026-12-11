import React from 'react';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
}

export function Tabs<T extends string = string>({
  items,
  activeId,
  onChange,
  ariaLabel = 'Separadores',
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#DDE3EA]"
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={[
              'relative inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer',
              'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]',
              active
                ? 'text-[#0B57D0] bg-[#E8F0FE]/70'
                : 'text-[#444746] hover:text-[#1F1F1F] hover:bg-[#F3F6FC]',
            ].join(' ')}
          >
            {item.icon && <span className="shrink-0">{item.icon}</span>}
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={[
                  'text-xs tabular-nums px-1.5 py-0.5 rounded-md',
                  active ? 'bg-[#D3E3FD] text-[#041E49]' : 'bg-[#EFF2F5] text-[#444746]',
                ].join(' ')}
              >
                {item.count}
              </span>
            )}
            {active && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-[#0B57D0]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
