import React, { useState } from 'react';
import {
  Bell,
  Building2,
  ChevronDown,
  Menu,
  Search,
  UserCircle2,
  Check,
} from 'lucide-react';
import type {
  AppNotificationItem,
  ContextualHelpEntry,
  CoreRouteId,
  HowToGuide,
  Organization,
} from '../../packages/types/index';
import {
  Badge,
  Button,
  Dialog,
  Dropdown,
  HelpButton,
} from '@clique/design-system';

export interface TopBarProps {
  activeOrganization: Organization;
  organizations: Organization[];
  onSwitchOrganization: (organizationId: string) => void;
  notifications: AppNotificationItem[];
  onMarkAllNotificationsRead: () => void;
  activeHelp: ContextualHelpEntry;
  recommendedGuides: HowToGuide[];
  completedGuideSteps: Record<string, string[]>;
  onOpenHowToCenter: (guideId?: string) => void;
  onOpenMobileMenu: () => void;
  onNavigate: (route: CoreRouteId) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeOrganization,
  organizations,
  onSwitchOrganization,
  notifications,
  onMarkAllNotificationsRead,
  activeHelp,
  recommendedGuides,
  completedGuideSteps,
  onOpenHowToCenter,
  onOpenMobileMenu,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const quickNavItems: { label: string; route: CoreRouteId }[] = [
    { label: 'Visão geral do Core', route: 'overview' },
    { label: 'Organizações', route: 'organizations' },
    { label: 'Utilizadores e Perfis', route: 'users' },
    { label: 'Gestão de Módulos', route: 'modules' },
    { label: 'Integrações & APIs', route: 'integrations' },
    { label: 'Registo de Auditoria', route: 'audit' },
    { label: 'Configurações do Core', route: 'settings' },
    { label: 'Central Como Fazer (Guias)', route: 'how-to' },
  ];
  const quickNavMatches = quickNavItems.filter((item) =>
    searchQuery.trim()
      ? item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
      : true,
  );

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#DDE3EA] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
      {/* Zona esquerda: Menu mobile + Seletor de organização ativa */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 md:flex-initial">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Abrir menu lateral"
          className="lg:hidden w-10 h-10 rounded-full inline-flex items-center justify-center text-[#444746] hover:bg-[#EEF2F7] cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <Dropdown
          headerNote="Organização ativa (dados demo)"
          widthClass="w-72"
          items={organizations.map((org) => ({
            id: org.id,
            label: org.name,
            description: `${org.slug} · ${org.taxId}`,
            active: org.id === activeOrganization.id,
            icon:
              org.id === activeOrganization.id ? (
                <Check className="w-4 h-4 text-[#0B57D0]" aria-hidden="true" />
              ) : (
                <Building2 className="w-4 h-4 text-[#444746]" aria-hidden="true" />
              ),
            onSelect: () => onSwitchOrganization(org.id),
          }))}
          trigger={({ open, toggle }) => (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-label={`Organização ativa: ${activeOrganization.name}. Clique para alternar.`}
              className="inline-flex items-center gap-2 h-10 px-3 sm:px-3.5 rounded-full bg-[#F0F4F9] hover:bg-[#E4ECF7] border border-[#DDE3EA] text-sm font-medium text-[#1F1F1F] transition-colors duration-150 cursor-pointer max-w-[175px] sm:max-w-[280px] min-w-0"
            >
              <Building2 className="w-4 h-4 text-[#0B57D0] shrink-0" aria-hidden="true" />
              <span className="truncate">{activeOrganization.name}</span>
              <ChevronDown className="w-4 h-4 text-[#444746] shrink-0" aria-hidden="true" />
            </button>
          )}
        />
      </div>

      {/* Zona central: Pesquisa global (inicialmente apenas visual / atalho rápido) */}
      <div className="hidden md:block relative flex-1 max-w-md">
        <label htmlFor="clique-global-search" className="sr-only">
          Pesquisa global visual
        </label>
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-[#444746] absolute left-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="clique-global-search"
            type="search"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisa global (pré-visualização visual)..."
            className="w-full h-10 pl-10 pr-4 rounded-full bg-[#F3F6FC] border border-[#DDE3EA] text-sm text-[#1F1F1F] placeholder:text-[#747775] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B57D0]/30 focus:border-[#0B57D0] transition-colors"
          />
        </div>
        {searchFocused && (
          <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white border border-[#DDE3EA] shadow-[0_8px_24px_rgba(4,30,73,0.12)] py-2 z-40">
            <div className="px-4 py-1.5 text-[11px] font-medium text-[#444746] border-b border-[#EEF2F7]">
              Pesquisa global em preparação · Atalhos de navegação do Core
            </div>
            {quickNavMatches.length === 0 ? (
              <div className="px-4 py-3 text-xs text-[#444746]">
                Nenhuma secção do Core corresponde a «{searchQuery}».
              </div>
            ) : (
              quickNavMatches.map((match) => (
                <button
                  key={match.route}
                  type="button"
                  onMouseDown={() => {
                    onNavigate(match.route);
                    setSearchQuery('');
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-[#1F1F1F] hover:bg-[#F3F6FC] cursor-pointer"
                >
                  {match.label}
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Zona direita: Notificações, Ajuda, Perfil */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setNotificationsOpen(true)}
          aria-label={`Notificações (${unreadCount} por ler)`}
          className="relative w-10 h-10 rounded-full inline-flex items-center justify-center text-[#444746] hover:bg-[#E8F0FE] hover:text-[#0B57D0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]"
        >
          <Bell className="w-5 h-5" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#0B57D0] text-white text-[10px] font-semibold leading-4 text-center tabular-nums">
              {unreadCount}
            </span>
          )}
        </button>

        <HelpButton
          help={activeHelp}
          variant="icon"
          guides={recommendedGuides}
          completedGuideSteps={completedGuideSteps}
          onOpenHowToCenter={onOpenHowToCenter}
        />

        <button
          type="button"
          onClick={() => setProfileOpen(true)}
          aria-label="Perfil do utilizador em sessão demonstrativa"
          className="inline-flex items-center gap-2 h-10 pl-1.5 pr-2 sm:pr-3 rounded-full hover:bg-[#F3F6FC] border border-transparent hover:border-[#DDE3EA] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]"
        >
          <span className="w-7 h-7 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-semibold inline-flex items-center justify-center">
            HV
          </span>
          <span className="hidden sm:inline text-xs font-medium text-[#1F1F1F] whitespace-nowrap">
            Sessão Demo
          </span>
        </button>
      </div>

      {/* Diálogo de Notificações */}
      <Dialog
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        title="Notificações da Plataforma"
        subtitle="Avisos de arquitetura e eventos de demonstração desta instância."
        size="md"
        footer={
          <>
            <Button variant="text" onClick={onMarkAllNotificationsRead}>
              Marcar todas como lidas
            </Button>
            <Button variant="tonal" onClick={() => setNotificationsOpen(false)}>
              Fechar
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={[
                'rounded-2xl border p-4',
                n.read
                  ? 'bg-[#F8FAFD] border-[#EEF2F7]'
                  : 'bg-[#E8F0FE]/60 border-[#C2D7FA]',
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-sm font-semibold text-[#1F1F1F]">{n.title}</span>
                <Badge
                  label={n.read ? 'Lida' : 'Nova'}
                  tone={n.read ? 'neutral' : 'info'}
                />
              </div>
              <p className="text-xs text-[#444746] leading-relaxed">{n.message}</p>
              <div className="text-[11px] text-[#747775] mt-2">{n.timestampLabel}</div>
            </div>
          ))}
        </div>
      </Dialog>

      {/* Diálogo de Perfil (Honestidade técnica sobre ausência de autenticação real nesta fase) */}
      <Dialog
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Perfil de Demonstração"
        subtitle="Esta primeira etapa apresenta a fundação estrutural sem simulação falsa de login."
        size="sm"
        footer={
          <Button variant="tonal" onClick={() => setProfileOpen(false)}>
            Fechar
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F3F6FC] border border-[#DDE3EA]">
            <UserCircle2 className="w-10 h-10 text-[#0B57D0] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#1F1F1F]">
                Helena Vasconcelos (Demo)
              </div>
              <div className="text-xs text-[#444746] truncate">
                Perfil previsto: Administrador do Core
              </div>
            </div>
          </div>
          <div className="text-xs text-[#444746] leading-relaxed space-y-1.5">
            <p>
              <strong>Estado de autenticação:</strong> Não implementada nesta fundação. Nenhuma credencial ou token é validado ou armazenado no navegador.
            </p>
            <p>
              <strong>Organização ativa:</strong> {activeOrganization.name} ({activeOrganization.slug})
            </p>
          </div>
        </div>
      </Dialog>
    </header>
  );
};
