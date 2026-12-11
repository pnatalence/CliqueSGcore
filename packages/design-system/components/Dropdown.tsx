import React, { useEffect, useRef, useState } from 'react';

export interface DropdownItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  active?: boolean;
  danger?: boolean;
  onSelect: () => void;
}

export interface DropdownProps {
  trigger: (props: { open: boolean; toggle: () => void }) => React.ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  widthClass?: string;
  headerNote?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  items,
  align = 'left',
  widthClass = 'w-64',
  headerNote,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      {trigger({ open, toggle: () => setOpen((prev) => !prev) })}

      {open && (
        <div
          role="menu"
          className={[
            'absolute mt-2 z-40 rounded-2xl bg-white border border-[#DDE3EA] py-2',
            'shadow-[0_8px_24px_rgba(4,30,73,0.12)]',
            align === 'right' ? 'right-0' : 'left-0',
            widthClass,
          ].join(' ')}
        >
          {headerNote && (
            <div className="px-4 py-1.5 text-xs font-medium text-[#444746] border-b border-[#EEF2F7] mb-1">
              {headerNote}
            </div>
          )}
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => {
                item.onSelect();
                setOpen(false);
              }}
              className={[
                'w-full text-left px-4 py-2.5 flex items-start gap-3 transition-colors duration-100 cursor-pointer',
                'focus-visible:outline-none focus-visible:bg-[#E8F0FE]',
                item.active
                  ? 'bg-[#E8F0FE] text-[#041E49]'
                  : item.danger
                    ? 'text-[#B3261E] hover:bg-[#FCE8E6]'
                    : 'text-[#1F1F1F] hover:bg-[#F3F6FC]',
              ].join(' ')}
            >
              {item.icon && <span className="mt-0.5 shrink-0">{item.icon}</span>}
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium truncate">{item.label}</span>
                {item.description && (
                  <span className="block text-xs text-[#444746] mt-0.5">{item.description}</span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
