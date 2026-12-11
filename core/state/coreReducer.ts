import type {
  AppNotificationItem,
  AuditEntry,
  CoreSettings,
  CoreUser,
  IntegrationRecord,
  ModuleManifest,
  Organization,
} from '../../packages/types/index';
import { findActiveDependents } from '../../packages/module-sdk/index';
import {
  DEMO_AUDIT_ENTRIES,
  DEMO_INTEGRATIONS,
  DEMO_MODULES,
  DEMO_ORGANIZATIONS,
  DEMO_USERS,
  INITIAL_CORE_SETTINGS,
  INITIAL_NOTIFICATIONS,
} from '../demo-data/seed';

export interface CoreState {
  organizations: Organization[];
  activeOrganizationId: string;
  users: CoreUser[];
  modules: ModuleManifest[];
  integrations: IntegrationRecord[];
  auditLogs: AuditEntry[];
  settings: CoreSettings;
  notifications: AppNotificationItem[];
  completedGuideSteps: Record<string, string[]>;
  bookmarkedGuideIds: string[];
}

export type CoreAction =
  | { type: 'SET_ACTIVE_ORGANIZATION'; organizationId: string }
  | { type: 'ADD_ORGANIZATION'; organization: Organization; actorName?: string }
  | { type: 'UPDATE_ORGANIZATION'; organization: Organization; actorName?: string }
  | { type: 'ADD_USER'; user: CoreUser; actorName?: string }
  | { type: 'UPDATE_USER'; user: CoreUser; actorName?: string }
  | { type: 'TOGGLE_USER_STATUS'; userId: string; actorName?: string }
  | { type: 'TOGGLE_MODULE_ACTIVE'; moduleId: string; actorName?: string }
  | { type: 'UPDATE_SETTINGS'; settings: CoreSettings; actorName?: string }
  | { type: 'MARK_ALL_NOTIFICATIONS_READ' }
  | { type: 'TOGGLE_HOWTO_STEP'; guideId: string; stepId: string }
  | { type: 'RESET_HOWTO_PROGRESS'; guideId?: string }
  | { type: 'TOGGLE_BOOKMARK_GUIDE'; guideId: string };

export function createInitialCoreState(
  persistedHelp?: {
    completedGuideSteps?: Record<string, string[]>;
    bookmarkedGuideIds?: string[];
  },
): CoreState {
  return {
    organizations: DEMO_ORGANIZATIONS,
    activeOrganizationId: DEMO_ORGANIZATIONS[0].id,
    users: DEMO_USERS,
    modules: DEMO_MODULES,
    integrations: DEMO_INTEGRATIONS,
    auditLogs: DEMO_AUDIT_ENTRIES,
    settings: INITIAL_CORE_SETTINGS,
    notifications: INITIAL_NOTIFICATIONS,
    completedGuideSteps: persistedHelp?.completedGuideSteps ?? {},
    bookmarkedGuideIds: persistedHelp?.bookmarkedGuideIds ?? [],
  };
}

function nowTimestamp(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

function createSessionAudit(
  organizationId: string,
  action: string,
  target: string,
  actorName = 'Sessão Demonstrativa',
  severity: AuditEntry['severity'] = 'info',
): AuditEntry {
  return {
    id: `aud-sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: nowTimestamp(),
    actorName,
    organizationId,
    action,
    target,
    severity,
    origin: 'sessao_local',
  };
}

export function coreReducer(state: CoreState, action: CoreAction): CoreState {
  switch (action.type) {
    case 'SET_ACTIVE_ORGANIZATION': {
      const targetOrg = state.organizations.find((org) => org.id === action.organizationId);
      if (!targetOrg || targetOrg.id === state.activeOrganizationId) {
        return state;
      }
      return {
        ...state,
        activeOrganizationId: targetOrg.id,
        auditLogs: [
          createSessionAudit(
            targetOrg.id,
            'Mudança de organização ativa',
            targetOrg.name,
          ),
          ...state.auditLogs,
        ],
      };
    }

    case 'ADD_ORGANIZATION': {
      return {
        ...state,
        organizations: [action.organization, ...state.organizations],
        auditLogs: [
          createSessionAudit(
            action.organization.id,
            'Registo de nova organização (sessão)',
            `${action.organization.name} (${action.organization.slug})`,
            action.actorName,
          ),
          ...state.auditLogs,
        ],
      };
    }

    case 'UPDATE_ORGANIZATION': {
      return {
        ...state,
        organizations: state.organizations.map((org) =>
          org.id === action.organization.id ? action.organization : org,
        ),
        auditLogs: [
          createSessionAudit(
            action.organization.id,
            'Atualização de dados organizacionais',
            action.organization.name,
            action.actorName,
          ),
          ...state.auditLogs,
        ],
      };
    }

    case 'ADD_USER': {
      return {
        ...state,
        users: [action.user, ...state.users],
        auditLogs: [
          createSessionAudit(
            action.user.organizationId,
            'Adição de utilizador ao diretório',
            `${action.user.fullName} (${action.user.role})`,
            action.actorName,
          ),
          ...state.auditLogs,
        ],
      };
    }

    case 'UPDATE_USER': {
      return {
        ...state,
        users: state.users.map((usr) => (usr.id === action.user.id ? action.user : usr)),
        auditLogs: [
          createSessionAudit(
            action.user.organizationId,
            'Atualização de perfil de utilizador',
            action.user.fullName,
            action.actorName,
          ),
          ...state.auditLogs,
        ],
      };
    }

    case 'TOGGLE_USER_STATUS': {
      const targetUser = state.users.find((u) => u.id === action.userId);
      if (!targetUser) return state;
      const nextStatus = targetUser.status === 'ativo' ? 'inativo' : 'ativo';
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === action.userId
            ? {
                ...u,
                status: nextStatus,
                lastActivityLabel:
                  nextStatus === 'ativo'
                    ? 'Ativado nesta sessão'
                    : 'Desativado nesta sessão',
              }
            : u,
        ),
        auditLogs: [
          createSessionAudit(
            targetUser.organizationId,
            nextStatus === 'ativo' ? 'Ativação de utilizador' : 'Desativação de utilizador',
            targetUser.fullName,
            action.actorName,
            nextStatus === 'inativo' ? 'aviso' : 'info',
          ),
          ...state.auditLogs,
        ],
      };
    }

    case 'TOGGLE_MODULE_ACTIVE': {
      const targetModule = state.modules.find((m) => m.id === action.moduleId);
      if (!targetModule) return state;

      // Impede alteração em módulos disponíveis não instalados ou incompatíveis
      if (targetModule.status === 'disponivel' || targetModule.status === 'incompativel') {
        return state;
      }

      const isCurrentlyActive =
        targetModule.status === 'instalado' || targetModule.status === 'atualizacao_disponivel';

      if (isCurrentlyActive) {
        const dependents = findActiveDependents(targetModule.id, state.modules);
        if (dependents.length > 0) {
          return state;
        }
      }

      const nextStatus = isCurrentlyActive
        ? 'desativado'
        : targetModule.latestAvailableVersion
          ? 'atualizacao_disponivel'
          : 'instalado';

      return {
        ...state,
        modules: state.modules.map((m) =>
          m.id === action.moduleId ? { ...m, status: nextStatus } : m,
        ),
        auditLogs: [
          createSessionAudit(
            state.activeOrganizationId,
            isCurrentlyActive ? 'Desativação de módulo (demo)' : 'Reativação de módulo (demo)',
            `${targetModule.name} v${targetModule.version}`,
            action.actorName,
            isCurrentlyActive ? 'aviso' : 'info',
          ),
          ...state.auditLogs,
        ],
      };
    }

    case 'UPDATE_SETTINGS': {
      return {
        ...state,
        settings: action.settings,
        auditLogs: [
          createSessionAudit(
            state.activeOrganizationId,
            'Atualização das configurações do Core',
            `${action.settings.platformDisplayName} · ${action.settings.targetDeploymentMode}`,
            action.actorName,
          ),
          ...state.auditLogs,
        ],
      };
    }

    case 'MARK_ALL_NOTIFICATIONS_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };
    }

    case 'TOGGLE_HOWTO_STEP': {
      const currentSteps = state.completedGuideSteps[action.guideId] ?? [];
      const exists = currentSteps.includes(action.stepId);
      const nextSteps = exists
        ? currentSteps.filter((id) => id !== action.stepId)
        : [...currentSteps, action.stepId];
      return {
        ...state,
        completedGuideSteps: {
          ...state.completedGuideSteps,
          [action.guideId]: nextSteps,
        },
      };
    }

    case 'RESET_HOWTO_PROGRESS': {
      if (!action.guideId) {
        return {
          ...state,
          completedGuideSteps: {},
        };
      }
      const nextMap = { ...state.completedGuideSteps };
      delete nextMap[action.guideId];
      return {
        ...state,
        completedGuideSteps: nextMap,
      };
    }

    case 'TOGGLE_BOOKMARK_GUIDE': {
      const exists = state.bookmarkedGuideIds.includes(action.guideId);
      return {
        ...state,
        bookmarkedGuideIds: exists
          ? state.bookmarkedGuideIds.filter((id) => id !== action.guideId)
          : [...state.bookmarkedGuideIds, action.guideId],
      };
    }

    default:
      return state;
  }
}

export interface CoreOverviewStats {
  activeOrganization: Organization;
  totalOrganizations: number;
  totalUsersInActiveOrg: number;
  totalUsersAllOrgs: number;
  installedModulesCount: number;
  disabledModulesCount: number;
  operationalIntegrationsCount: number;
  totalIntegrationsCount: number;
}

export function getCoreOverviewStats(state: CoreState): CoreOverviewStats {
  const activeOrganization =
    state.organizations.find((o) => o.id === state.activeOrganizationId) ??
    state.organizations[0];

  const totalUsersInActiveOrg = state.users.filter(
    (u) => u.organizationId === activeOrganization.id,
  ).length;

  const installedModulesCount = state.modules.filter(
    (m) => m.status === 'instalado' || m.status === 'atualizacao_disponivel',
  ).length;

  const disabledModulesCount = state.modules.filter((m) => m.status === 'desativado').length;

  const operationalIntegrationsCount = state.integrations.filter(
    (i) => i.status === 'operacional',
  ).length;

  return {
    activeOrganization,
    totalOrganizations: state.organizations.length,
    totalUsersInActiveOrg,
    totalUsersAllOrgs: state.users.length,
    installedModulesCount,
    disabledModulesCount,
    operationalIntegrationsCount,
    totalIntegrationsCount: state.integrations.length,
  };
}
