import React from 'react';
import { X } from 'lucide-react';
import type { CoreRouteId, ModuleManifest } from '../../../packages/types/index';
import { BrandMark } from './BrandMark';

export interface SidebarNavItem {
  id: CoreRouteId;
  label: string;
  icon: React.ReactNode;
  badgeText?: string;
}

export interface SidebarProps {
  coreItems: SidebarNavItem[];
  installedModules: ModuleManifest[];
  activeRoute: CoreRouteId;
  activeModuleId?: string | null;
  onNavigate: (route: CoreRouteId, moduleId?: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  coreItems,
  installedModules,
  activeRoute,
  activeModuleId,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (route: CoreRouteId, moduleId?: string) => {
    onNavigate(route, moduleId);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#F0F4F9] border-r border-[#DDE3EA] w-[264px]">
      <div className="flex items-center justify-between px-5 h-16 border-b border-[#DDE3EA]/80 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <BrandMark size={32} />
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-tight text-[#041E49] whitespace-nowrap">
              Clique SG
            </div>
            <div className="text-[11px] font-medium text-[#444746] whitespace-nowrap">
              PN Clique · Core
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Fechar menu de navegação"
          className="lg:hidden w-9 h-9 rounded-full inline-flex items-center justify-center text-[#444746] hover:bg-[#E1E8F2] cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Navegação principal do Core"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-6"
      >
        <div>
          <div className="px-3 mb-2 text-xs font-semibold text-[#444746]">
            Plataforma Core
          </div>
          <ul className="space-y-1">
            {coreItems.map((item) => {
              const isActive = activeRoute === item.id && !activeModuleId;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={[
                      'w-full flex items-center justify-between gap-3 px-4 h-11 rounded-full text-sm font-medium',
                      'transition-colors duration-150 cursor-pointer whitespace-nowrap',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]',
                      isActive
                        ? 'bg-[#D3E3FD] text-[#041E49] font-semibold'
                        : 'text-[#444746] hover:bg-[#E4ECF7] hover:text-[#1F1F1F]',
                    ].join(' ')}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="shrink-0" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badgeText && (
                      <span className="text-xs tabular-nums text-[#444746] shrink-0">
                        {item.badgeText}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="pt-3 border-t border-[#DDE3EA]">
          <div className="px-3 mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#444746]">
              Módulos instalados
            </span>
            <span className="text-xs tabular-nums text-[#444746]">
              {installedModules.length}
            </span>
          </div>

          {installedModules.length === 0 ? (
            <p className="px-3 py-2 text-xs text-[#444746] leading-relaxed">
              Nenhum módulo ativo nesta sessão. Utilize a área de Módulos para gerir extensões.
            </p>
          ) : (
            <ul className="space-y-1">
              {installedModules.map((mod) => {
                const isActive =
                  activeRoute === 'module-contract' && activeModuleId === mod.id;
                return (
                  <li key={mod.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect('module-contract', mod.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={[
                        'w-full flex items-center justify-between gap-2 px-4 h-10 rounded-full text-xs font-medium',
                        'transition-colors duration-150 cursor-pointer whitespace-nowrap',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]',
                        isActive
                          ? 'bg-[#D3E3FD] text-[#041E49] font-semibold'
                          : 'text-[#444746] hover:bg-[#E4ECF7] hover:text-[#1F1F1F]',
                      ].join(' ')}
                    >
                      <span className="truncate">{mod.name}</span>
                      <span className="font-mono text-[11px] text-[#444746] shrink-0">
                        v{mod.version}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </nav>

      <div className="px-4 py-3.5 border-t border-[#DDE3EA] text-xs text-[#444746]">
        <div className="font-medium text-[#1F1F1F]">Fundação Modular</div>
        <div className="mt-0.5 tabular-nums">Núcleo v0.1.0 · Dados demo</div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#041E49]/35"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full">{navContent}</aside>
        </div>
      )}
    </>
  );
};
