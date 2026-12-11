import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type {
  ContextualHelpEntry,
  HowToGuide,
} from '../../../packages/types/index';
import { MODULE_PASTEL_THEMES, type ModuleAccentKey } from '../tokens';
import { MetadataLine } from './Badge';
import { Dropdown, type DropdownItem } from './Dropdown';
import { HelpButton } from './HelpButton';

export interface PageHeaderAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}

export interface PageHeaderProps {
  moduleKey: ModuleAccentKey;
  title: string;
  description?: string;
  metadata?: string[];
  actions: PageHeaderAction[];
  optionsMenuItems?: DropdownItem[];
  onOptionsClick?: () => void;
  optionsButtonLabel?: string;
  optionsIcon?: React.ReactNode;
  help?: ContextualHelpEntry;
  helpGuides?: HowToGuide[];
  completedGuideSteps?: Record<string, string[]>;
  onOpenHowToCenter?: (guideId?: string) => void;
}

/**
 * Cabeçalho oficial das páginas do Clique SG (Material Design 3).
 *
 * Padrão obrigatório de botões no topo das páginas:
 * - Botões grandes, horizontais, formato Pill/Stadium (`rounded-full`, `h-11`), ícone SVG à esquerda e texto à direita.
 * - Fundo em tons pastel correspondentes ao módulo com contraste harmonioso e sombra suave.
 * - Botões de ação principais alinhados à esquerda (com scroll horizontal em ecrãs pequenos).
 * - Botão circular de filtros/opções apenas com ícone alinhado à direita.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  moduleKey,
  title,
  description,
  metadata = [],
  actions,
  optionsMenuItems,
  onOptionsClick,
  optionsButtonLabel = 'Filtros e opções da página',
  optionsIcon,
  help,
  helpGuides,
  completedGuideSteps,
  onOpenHowToCenter,
}) => {
  const theme = MODULE_PASTEL_THEMES[moduleKey];

  const circularOptionsButton = (onClick?: () => void, ariaExpanded?: boolean) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={optionsButtonLabel}
      aria-expanded={ariaExpanded}
      title={optionsButtonLabel}
      className={[
        'w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer',
        'border transition-[background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.2,0,0,1)]',
        'shadow-[0_2px_8px_rgba(11,87,208,0.08)] hover:shadow-[0_4px_12px_rgba(11,87,208,0.14)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0] focus-visible:ring-offset-2',
        'active:scale-95',
        theme.bg,
        theme.hoverBg,
        theme.activeBg,
        theme.text,
        theme.border,
      ].join(' ')}
    >
      {optionsIcon ?? <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />}
    </button>
  );

  return (
    <header className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="space-y-1 min-w-0">
          {metadata.length > 0 && <MetadataLine items={metadata} />}
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#1F1F1F] text-balance">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-[#444746] max-w-3xl leading-relaxed">{description}</p>
          )}
        </div>
        {help && (
          <div className="shrink-0 self-start">
            <HelpButton
              help={help}
              guides={helpGuides}
              completedGuideSteps={completedGuideSteps}
              onOpenHowToCenter={onOpenHowToCenter}
            />
          </div>
        )}
      </div>

      {/* Barra obrigatória de ações no topo das páginas */}
      <div
        className="flex items-center justify-between gap-3 py-1"
        data-testid="page-header-action-bar"
      >
        <div className="flex items-center gap-3 overflow-x-auto py-1 pr-2 min-w-0">
          {actions.map((action) => (
            <button
              key={action.id}
              type="button"
              disabled={action.disabled}
              aria-pressed={action.active !== undefined ? action.active : undefined}
              onClick={action.onClick}
              className={[
                'inline-flex items-center justify-center gap-2.5 h-11 px-5 rounded-full',
                'text-sm font-medium whitespace-nowrap shrink-0 border cursor-pointer select-none',
                'shadow-[0_2px_8px_rgba(11,87,208,0.08)] hover:shadow-[0_4px_12px_rgba(11,87,208,0.14)]',
                'transition-[background-color,box-shadow,transform,opacity] duration-150 ease-[cubic-bezier(0.2,0,0,1)]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0] focus-visible:ring-offset-2',
                'disabled:opacity-50 disabled:pointer-events-none active:scale-[0.985]',
                action.active ? `${theme.activeBg} ring-1 ring-inset ring-current/25` : theme.bg,
                theme.hoverBg,
                theme.activeBg,
                theme.text,
                theme.border,
              ].join(' ')}
            >
              <span className="inline-flex items-center shrink-0" aria-hidden="true">
                {action.icon}
              </span>
              <span>{action.label}</span>
            </button>
          ))}
        </div>

        <div className="shrink-0 flex items-center">
          {optionsMenuItems && optionsMenuItems.length > 0 ? (
            <Dropdown
              align="right"
              headerNote="Opções desta vista"
              items={optionsMenuItems}
              trigger={({ open, toggle }) => circularOptionsButton(toggle, open)}
            />
          ) : (
            circularOptionsButton(onOptionsClick)
          )}
        </div>
      </div>
    </header>
  );
};
