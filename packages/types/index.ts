/**
 * Contratos e tipos centrais do Clique SG (PN Clique).
 * Base tipada partilhada entre o Core, o Design System e futuros módulos.
 */

export const CORE_VERSION = '0.1.0';

export type CoreRouteId =
  | 'overview'
  | 'organizations'
  | 'users'
  | 'modules'
  | 'integrations'
  | 'audit'
  | 'settings'
  | 'how-to'
  | 'module-contract';

export type DeploymentProfile = 'cloud' | 'offline_lan' | 'offline_individual';

export type OrganizationSector =
  | 'formacao'
  | 'saude'
  | 'empresa'
  | 'educacao'
  | 'outro';

export type OrganizationStatus = 'ativa' | 'em_preparacao' | 'suspensa';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  taxId: string;
  sector: OrganizationSector;
  deploymentProfile: DeploymentProfile;
  contactEmail: string;
  country: string;
  status: OrganizationStatus;
  createdAt: string;
  isDemo: true;
}

export type UserRole =
  | 'administrador_core'
  | 'gestor_organizacao'
  | 'operador'
  | 'auditor';

export type UserStatus = 'ativo' | 'inativo' | 'pendente';

export interface CoreUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  organizationId: string;
  status: UserStatus;
  department?: string;
  lastActivityLabel: string;
  isDemo: true;
}

export type ModuleCategory =
  | 'oficiais'
  | 'externos'
  | 'transversais'
  | 'especializados';

export type ModuleStatus =
  | 'instalado'
  | 'disponivel'
  | 'desativado'
  | 'atualizacao_disponivel'
  | 'incompativel';

export type LicenseType =
  | 'core_incluido'
  | 'subscricao_mensal'
  | 'licenca_perpetua'
  | 'parceiro_externo';

export interface ModuleDependency {
  moduleId: string;
  minVersion: string;
  required: boolean;
}

export interface ModulePermission {
  scope: string;
  description: string;
  accessLevel: 'leitura' | 'escrita' | 'administracao';
}

export interface ModuleOperation {
  id: string;
  label: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH';
  apiPath: string;
  description: string;
}

export interface ModuleCompatibility {
  minCoreVersion: string;
  maxCoreVersion?: string;
  supportedModes: DeploymentProfile[];
}

export interface ModuleSettingSchema {
  key: string;
  label: string;
  type: 'string' | 'boolean' | 'select';
  defaultValue: string | boolean;
  description: string;
}

/**
 * Contrato oficial de manifesto de módulo do Clique SG.
 * Nenhum módulo tem acesso direto à base de dados do Core.
 * Toda a comunicação ocorre via CoreServiceGateway e APIs autorizadas.
 */
export interface ModuleManifest {
  id: string;
  name: string;
  description: string;
  vendor: string;
  version: string;
  latestAvailableVersion?: string;
  category: ModuleCategory;
  status: ModuleStatus;
  licenseType: LicenseType;
  compatibility: ModuleCompatibility;
  dependencies: ModuleDependency[];
  permissions: ModulePermission[];
  operations: ModuleOperation[];
  settingsSchema: ModuleSettingSchema[];
  databaseAccessPolicy: 'api_gateway_only';
  isDemo: true;
}

/**
 * Contrato previsto para comunicação entre módulos e serviços do Core.
 * Não expõe ligações SQL nem credenciais ao código de módulo.
 */
export interface CoreServiceGateway {
  readonly gatewayVersion: string;
  readonly activeOrganizationId: string;
  requestAuthorizedEndpoint: (
    moduleId: string,
    operationId: string,
    payload?: Record<string, unknown>,
  ) => Promise<{ ok: boolean; reason: string }>;
}

export type IntegrationStatus = 'operacional' | 'degradado' | 'inativo' | 'planeado';

export interface IntegrationRecord {
  id: string;
  name: string;
  protocol: 'REST / OpenAPI' | 'Webhook Assinado' | 'Event Bus Interno' | 'Sincronização LAN';
  direction: 'entrada' | 'saida' | 'bidirecional';
  status: IntegrationStatus;
  ownerModule: string;
  endpointPreview: string;
  description: string;
  isDemo: true;
}

export type AuditSeverity = 'info' | 'aviso' | 'critico';

export interface AuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  organizationId: string;
  action: string;
  target: string;
  severity: AuditSeverity;
  origin: 'sessao_local' | 'registo_demonstracao';
}

export interface CoreSettings {
  platformDisplayName: string;
  defaultLocale: 'pt-PT' | 'pt-BR' | 'en-US';
  timezone: string;
  targetDeploymentMode: DeploymentProfile;
  aiAssistantReady: boolean;
  strictModuleApiIsolation: boolean;
  auditRetentionDays: number;
  sessionTimeoutMinutes: number;
}

export type HowToCategory =
  | 'primeiros_passos'
  | 'organizacoes'
  | 'utilizadores'
  | 'modulos_sdk'
  | 'integracoes_seguranca'
  | 'operacao_offline';

export type HowToDifficulty = 'basico' | 'intermedio' | 'tecnico';

export interface HowToStep {
  id: string;
  title: string;
  instruction: string;
  fieldHint?: string;
  verificationTip?: string;
}

export interface HowToFaq {
  question: string;
  answer: string;
}

export interface HowToGuide {
  id: string;
  title: string;
  summary: string;
  category: HowToCategory;
  relatedRoute: CoreRouteId;
  difficulty: HowToDifficulty;
  estimatedMinutes: number;
  audienceRoles: UserRole[];
  prerequisites: string[];
  steps: HowToStep[];
  expectedOutcome: string;
  faqs: HowToFaq[];
  updatedAt: string;
}

export interface ContextualHelpEntry {
  routeId: CoreRouteId;
  title: string;
  summary: string;
  purpose: string;
  keyControls: { label: string; explanation: string }[];
  quickTips: string[];
  recommendedGuideIds: string[];
  aiReadinessNote: string;
}

export interface AppNotificationItem {
  id: string;
  title: string;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'error';
  timestampLabel: string;
  read: boolean;
}
