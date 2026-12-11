import React, { useEffect, useMemo, useReducer, useState } from 'react';
import {
  Blocks,
  BookOpen,
  Building2,
  FileCheck2,
  LayoutDashboard,
  Network,
  Settings,
  Users,
} from 'lucide-react';
import type { CoreRouteId } from '../packages/types/index';
import {
  CONTEXTUAL_HELP_BY_ROUTE,
  coreReducer,
  createInitialCoreState,
  getContextualGuidesForRoute,
  getCoreOverviewStats,
  HOW_TO_GUIDES,
} from '@clique/core';
import {
  Sidebar,
  ToastStack,
  type SidebarNavItem,
  type ToastMessage,
} from '@clique/design-system';
import { TopBar } from './components/TopBar';
import { OverviewPage } from './pages/OverviewPage';
import { OrganizationsPage } from './pages/OrganizationsPage';
import { UsersPage } from './pages/UsersPage';
import { ModulesPage } from './pages/ModulesPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { AuditPage } from './pages/AuditPage';
import { SettingsPage } from './pages/SettingsPage';
import { ModuleContractPage } from './pages/ModuleContractPage';
import { HowToCenterPage } from './pages/HowToCenterPage';

const HOWTO_STORAGE_KEY = 'clique_sg_howto_progress_v1';

function loadPersistedHowToState(): {
  completedGuideSteps?: Record<string, string[]>;
  bookmarkedGuideIds?: string[];
} {
  try {
    const raw = window.localStorage.getItem(HOWTO_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as {
      completedGuideSteps?: Record<string, string[]>;
      bookmarkedGuideIds?: string[];
    };
    return {
      completedGuideSteps:
        parsed.completedGuideSteps && typeof parsed.completedGuideSteps === 'object'
          ? parsed.completedGuideSteps
          : {},
      bookmarkedGuideIds: Array.isArray(parsed.bookmarkedGuideIds)
        ? parsed.bookmarkedGuideIds
        : [],
    };
  } catch {
    return {};
  }
}

export default function App() {
  const [state, dispatch] = useReducer(coreReducer, undefined, () =>
    createInitialCoreState(loadPersistedHowToState()),
  );
  const [activeRoute, setActiveRoute] = useState<CoreRouteId>('overview');
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [lastContextRoute, setLastContextRoute] = useState<CoreRouteId>('overview');
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        HOWTO_STORAGE_KEY,
        JSON.stringify({
          completedGuideSteps: state.completedGuideSteps,
          bookmarkedGuideIds: state.bookmarkedGuideIds,
        }),
      );
    } catch {
      // Ignora indisponibilidade de armazenamento local
    }
  }, [state.completedGuideSteps, state.bookmarkedGuideIds]);

  const stats = useMemo(() => getCoreOverviewStats(state), [state]);

  const installedActiveModules = useMemo(
    () =>
      state.modules.filter(
        (m) => m.status === 'instalado' || m.status === 'atualizacao_disponivel',
      ),
    [state.modules],
  );

  const pushToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleNavigate = (route: CoreRouteId, moduleId?: string) => {
    if (route !== 'how-to') {
      setLastContextRoute(route);
    }
    setActiveRoute(route);
    setActiveModuleId(moduleId ?? null);
  };

  const handleOpenHowToCenter = (guideId?: string) => {
    if (activeRoute !== 'how-to') {
      setLastContextRoute(activeRoute);
    }
    setSelectedGuideId(guideId ?? null);
    setActiveRoute('how-to');
    setActiveModuleId(null);
  };

  const coreNavItems: SidebarNavItem[] = [
    {
      id: 'overview',
      label: 'Visão geral',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'organizations',
      label: 'Organizações',
      icon: <Building2 className="w-4 h-4" />,
      badgeText: String(state.organizations.length),
    },
    {
      id: 'users',
      label: 'Utilizadores',
      icon: <Users className="w-4 h-4" />,
      badgeText: String(state.users.length),
    },
    {
      id: 'modules',
      label: 'Módulos',
      icon: <Blocks className="w-4 h-4" />,
      badgeText: String(installedActiveModules.length),
    },
    {
      id: 'integrations',
      label: 'Integrações',
      icon: <Network className="w-4 h-4" />,
    },
    {
      id: 'audit',
      label: 'Auditoria',
      icon: <FileCheck2 className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: 'Configurações',
      icon: <Settings className="w-4 h-4" />,
    },
    {
      id: 'how-to',
      label: 'Como Fazer',
      icon: <BookOpen className="w-4 h-4" />,
      badgeText: String(HOW_TO_GUIDES.length),
    },
  ];

  const activeHelp = CONTEXTUAL_HELP_BY_ROUTE[activeRoute];
  const recommendedGuides = useMemo(
    () => getContextualGuidesForRoute(HOW_TO_GUIDES, activeHelp),
    [activeHelp],
  );

  const selectedContractModule =
    activeRoute === 'module-contract' && activeModuleId
      ? state.modules.find((m) => m.id === activeModuleId) ?? null
      : null;

  const contextualHelpProps = {
    help: activeHelp,
    helpGuides: recommendedGuides,
    completedGuideSteps: state.completedGuideSteps,
    onOpenHowToCenter: handleOpenHowToCenter,
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFD] text-[#1F1F1F]">
      <Sidebar
        coreItems={coreNavItems}
        installedModules={installedActiveModules}
        activeRoute={activeRoute}
        activeModuleId={activeModuleId}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeOrganization={stats.activeOrganization}
          organizations={state.organizations}
          onSwitchOrganization={(organizationId) => {
            dispatch({ type: 'SET_ACTIVE_ORGANIZATION', organizationId });
            const org = state.organizations.find((o) => o.id === organizationId);
            if (org) {
              pushToast({
                tone: 'info',
                title: 'Organização ativa alterada',
                description: `Contexto definido para ${org.name} (sessão demo).`,
              });
            }
          }}
          notifications={state.notifications}
          onMarkAllNotificationsRead={() =>
            dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' })
          }
          activeHelp={activeHelp}
          recommendedGuides={recommendedGuides}
          completedGuideSteps={state.completedGuideSteps}
          onOpenHowToCenter={handleOpenHowToCenter}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={(route) => handleNavigate(route)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1360px] w-full mx-auto">
          {activeRoute === 'overview' && (
            <OverviewPage
              stats={stats}
              modules={state.modules}
              integrations={state.integrations}
              auditLogs={state.auditLogs}
              settings={state.settings}
              {...contextualHelpProps}
              onNavigate={(route) => handleNavigate(route)}
            />
          )}

          {activeRoute === 'organizations' && (
            <OrganizationsPage
              organizations={state.organizations}
              activeOrganizationId={state.activeOrganizationId}
              {...contextualHelpProps}
              onSelectActiveOrganization={(organizationId) => {
                dispatch({ type: 'SET_ACTIVE_ORGANIZATION', organizationId });
                pushToast({
                  tone: 'success',
                  title: 'Contexto organizacional atualizado',
                });
              }}
              onAddOrganization={(organization) => {
                dispatch({ type: 'ADD_ORGANIZATION', organization });
                pushToast({
                  tone: 'success',
                  title: 'Organização registada (demo)',
                  description: organization.name,
                });
              }}
              onUpdateOrganization={(organization) => {
                dispatch({ type: 'UPDATE_ORGANIZATION', organization });
                pushToast({
                  tone: 'success',
                  title: 'Organização atualizada (demo)',
                  description: organization.name,
                });
              }}
            />
          )}

          {activeRoute === 'users' && (
            <UsersPage
              users={state.users}
              organizations={state.organizations}
              activeOrganizationId={state.activeOrganizationId}
              {...contextualHelpProps}
              onAddUser={(user) => {
                dispatch({ type: 'ADD_USER', user });
                pushToast({
                  tone: 'success',
                  title: 'Utilizador adicionado (demo)',
                  description: user.fullName,
                });
              }}
              onUpdateUser={(user) => {
                dispatch({ type: 'UPDATE_USER', user });
                pushToast({
                  tone: 'success',
                  title: 'Utilizador atualizado (demo)',
                  description: user.fullName,
                });
              }}
              onToggleUserStatus={(userId) => {
                dispatch({ type: 'TOGGLE_USER_STATUS', userId });
                pushToast({
                  tone: 'info',
                  title: 'Estado do utilizador alterado',
                });
              }}
            />
          )}

          {activeRoute === 'modules' && (
            <ModulesPage
              modules={state.modules}
              {...contextualHelpProps}
              onToggleModule={(moduleId) => {
                dispatch({ type: 'TOGGLE_MODULE_ACTIVE', moduleId });
                const mod = state.modules.find((m) => m.id === moduleId);
                pushToast({
                  tone: 'info',
                  title: 'Estado do módulo atualizado',
                  description: mod?.name,
                });
              }}
              onNavigate={handleNavigate}
            />
          )}

          {activeRoute === 'integrations' && (
            <IntegrationsPage
              integrations={state.integrations}
              {...contextualHelpProps}
              onNavigate={(route) => handleNavigate(route)}
            />
          )}

          {activeRoute === 'audit' && (
            <AuditPage
              auditLogs={state.auditLogs}
              {...contextualHelpProps}
              onNavigate={(route) => handleNavigate(route)}
            />
          )}

          {activeRoute === 'settings' && (
            <SettingsPage
              settings={state.settings}
              {...contextualHelpProps}
              onUpdateSettings={(nextSettings) => {
                dispatch({ type: 'UPDATE_SETTINGS', settings: nextSettings });
                pushToast({
                  tone: 'success',
                  title: 'Configurações do Core guardadas',
                  description: 'Parâmetros aplicados na sessão demonstrativa.',
                });
              }}
            />
          )}

          {activeRoute === 'how-to' && (
            <HowToCenterPage
              guides={HOW_TO_GUIDES}
              help={activeHelp}
              helpGuides={recommendedGuides}
              completedGuideSteps={state.completedGuideSteps}
              bookmarkedGuideIds={state.bookmarkedGuideIds}
              initialGuideId={selectedGuideId}
              contextRoute={lastContextRoute}
              onToggleStep={(guideId, stepId) =>
                dispatch({ type: 'TOGGLE_HOWTO_STEP', guideId, stepId })
              }
              onResetProgress={(guideId) => {
                dispatch({ type: 'RESET_HOWTO_PROGRESS', guideId });
                pushToast({
                  tone: 'info',
                  title: guideId
                    ? 'Passos do guia reiniciados'
                    : 'Progresso da Central Como Fazer reiniciado',
                });
              }}
              onToggleBookmark={(guideId) => {
                const isRemoving = state.bookmarkedGuideIds.includes(guideId);
                dispatch({ type: 'TOGGLE_BOOKMARK_GUIDE', guideId });
                pushToast({
                  tone: 'info',
                  title: isRemoving
                    ? 'Guia removido dos favoritos'
                    : 'Guia guardado nos favoritos',
                });
              }}
              onNavigate={(route) => handleNavigate(route)}
            />
          )}

          {activeRoute === 'module-contract' && selectedContractModule && (
            <ModuleContractPage
              module={selectedContractModule}
              {...contextualHelpProps}
              onNavigate={(route) => handleNavigate(route)}
            />
          )}
        </main>
      </div>

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
