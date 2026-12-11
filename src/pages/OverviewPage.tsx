import React from 'react';
import {
  Activity,
  ArrowUpRight,
  Building2,
  Blocks,
  FileCheck2,
  Network,
  Settings,
  Users,
} from 'lucide-react';
import type {
  AuditEntry,
  ContextualHelpEntry,
  CoreRouteId,
  CoreSettings,
  HowToGuide,
  IntegrationRecord,
  ModuleManifest,
} from '../../packages/types/index';
import type { CoreOverviewStats } from '../../core/index';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  MetadataLine,
  PageHeader,
} from '@clique/design-system';

interface OverviewPageProps {
  stats: CoreOverviewStats;
  modules: ModuleManifest[];
  integrations: IntegrationRecord[];
  auditLogs: AuditEntry[];
  settings: CoreSettings;
  help: ContextualHelpEntry;
  helpGuides?: HowToGuide[];
  completedGuideSteps?: Record<string, string[]>;
  onOpenHowToCenter?: (guideId?: string) => void;
  onNavigate: (route: CoreRouteId) => void;
}

const DEPLOYMENT_LABELS: Record<string, string> = {
  cloud: 'Cloud Central',
  offline_lan: 'Offline LAN (Rede Local)',
  offline_individual: 'Offline Individual',
};

const SECTOR_LABELS: Record<string, string> = {
  formacao: 'Centro de Formação',
  saude: 'Saúde & Clínicas',
  empresa: 'Gestão Empresarial',
  educacao: 'Educação',
  outro: 'Outro setor',
};

export const OverviewPage: React.FC<OverviewPageProps> = ({
  stats,
  modules,
  integrations,
  auditLogs,
  settings,
  help,
  helpGuides,
  completedGuideSteps,
  onOpenHowToCenter,
  onNavigate,
}) => {
  const recentAudit = auditLogs.slice(0, 5);
  const updateAvailableCount = modules.filter(
    (m) => m.status === 'atualizacao_disponivel',
  ).length;
  const incompatibleCount = modules.filter((m) => m.status === 'incompativel').length;

  return (
    <div className="space-y-6">
      <PageHeader
        moduleKey="overview"
        title="Visão geral do Core"
        description="Consola central da fundação Clique SG. Acompanha a organização ativa, o ecossistema de módulos, o estado das integrações e a atividade recente."
        metadata={[
          'PN Clique',
          `Núcleo v0.1.0`,
          `Modo alvo: ${DEPLOYMENT_LABELS[settings.targetDeploymentMode]}`,
          'Dados de demonstração',
        ]}
        help={help}
        helpGuides={helpGuides}
        completedGuideSteps={completedGuideSteps}
        onOpenHowToCenter={onOpenHowToCenter}
        actions={[
          {
            id: 'go-orgs',
            label: 'Gerir organizações',
            icon: <Building2 className="w-4 h-4" />,
            onClick: () => onNavigate('organizations'),
          },
          {
            id: 'go-modules',
            label: 'Explorar módulos',
            icon: <Blocks className="w-4 h-4" />,
            onClick: () => onNavigate('modules'),
          },
          {
            id: 'go-users',
            label: 'Gerir utilizadores',
            icon: <Users className="w-4 h-4" />,
            onClick: () => onNavigate('users'),
          },
        ]}
        optionsMenuItems={[
          {
            id: 'opt-audit',
            label: 'Abrir registo de auditoria',
            icon: <FileCheck2 className="w-4 h-4 text-[#0B57D0]" />,
            onSelect: () => onNavigate('audit'),
          },
          {
            id: 'opt-settings',
            label: 'Configurações do Core',
            icon: <Settings className="w-4 h-4 text-[#444746]" />,
            onSelect: () => onNavigate('settings'),
          },
        ]}
      />

      <AlertBanner
        tone="info"
        title="Ambiente de demonstração estrutural (Fase 1 — Fundação)"
        description="Todos os números, organizações, utilizadores e módulos apresentados nesta página são dados demonstrativos em memória. A autenticação real e a base de dados PostgreSQL + Prisma serão ligadas nas próximas etapas."
      />

      {/* Resumo quantitativo de 4 colunas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card variant="outlined" padding="md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-[#444746]">Organização ativa (demo)</div>
              <div className="text-lg font-semibold text-[#1F1F1F] mt-1 truncate">
                {stats.activeOrganization.name}
              </div>
            </div>
            <Badge label="Ativa" tone="success" />
          </div>
          <MetadataLine
            className="mt-3"
            items={[
              SECTOR_LABELS[stats.activeOrganization.sector] ?? stats.activeOrganization.sector,
              `${stats.totalOrganizations} registadas`,
            ]}
          />
        </Card>

        <Card variant="outlined" padding="md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-[#444746]">Utilizadores (demo)</div>
              <div className="text-3xl font-semibold text-[#1F1F1F] mt-1 tabular-nums">
                {stats.totalUsersInActiveOrg}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-[#E8F0FE] text-[#0B57D0] flex items-center justify-center">
              <Users className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <MetadataLine
            className="mt-3"
            items={[
              'Na organização ativa',
              `${stats.totalUsersAllOrgs} no diretório global`,
            ]}
          />
        </Card>

        <Card variant="outlined" padding="md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-[#444746]">Módulos instalados (demo)</div>
              <div className="text-3xl font-semibold text-[#1F1F1F] mt-1 tabular-nums">
                {stats.installedModulesCount}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-[#E8F0FE] text-[#0B57D0] flex items-center justify-center">
              <Blocks className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <MetadataLine
            className="mt-3"
            items={[
              `${modules.length} no catálogo`,
              `${stats.disabledModulesCount} desativados`,
            ]}
          />
        </Card>

        <Card variant="outlined" padding="md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-[#444746]">Camada de integrações</div>
              <div className="text-3xl font-semibold text-[#1F1F1F] mt-1 tabular-nums">
                {stats.operationalIntegrationsCount}/{stats.totalIntegrationsCount}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-[#E8F0FE] text-[#0B57D0] flex items-center justify-center">
              <Network className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <MetadataLine
            className="mt-3"
            items={['1 barramento em sessão', '3 contratos planeados']}
          />
        </Card>
      </div>

      {/* Área principal em 2 colunas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Atividade recente */}
        <Card variant="outlined" padding="md" className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#1F1F1F]">Atividade recente</h2>
              <p className="text-xs text-[#444746] mt-0.5">
                Combina eventos de demonstração com alterações realizadas nesta sessão.
              </p>
            </div>
            <Button
              variant="text"
              size="sm"
              trailingIcon={<ArrowUpRight className="w-4 h-4" />}
              onClick={() => onNavigate('audit')}
            >
              Ver tudo
            </Button>
          </div>

          <div className="divide-y divide-[#EEF2F7]">
            {recentAudit.map((entry) => (
              <div
                key={entry.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#1F1F1F]">{entry.action}</div>
                  <MetadataLine
                    className="mt-0.5"
                    items={[entry.target, entry.actorName]}
                  />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge
                    label={
                      entry.origin === 'sessao_local' ? 'Sessão atual' : 'Demonstração'
                    }
                    tone={entry.origin === 'sessao_local' ? 'info' : 'neutral'}
                  />
                  <span className="text-xs font-mono tabular-nums text-[#444746]">
                    {entry.timestamp}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Avisos importantes & Acesso rápido */}
        <div className="space-y-4">
          <Card variant="tonal" padding="md">
            <h2 className="text-base font-semibold text-[#1F1F1F] mb-3">
              Avisos importantes
            </h2>
            <div className="space-y-3 text-xs text-[#444746] leading-relaxed">
              <div className="flex items-start justify-between gap-2">
                <span>Módulos com atualização sinalizada (demo)</span>
                <Badge
                  label={`${updateAvailableCount} pendente`}
                  tone={updateAvailableCount > 0 ? 'warning' : 'success'}
                />
              </div>
              <div className="flex items-start justify-between gap-2">
                <span>Módulos incompatíveis com Core v0.1.0</span>
                <Badge
                  label={`${incompatibleCount} assinalado`}
                  tone={incompatibleCount > 0 ? 'error' : 'success'}
                />
              </div>
              <div className="flex items-start justify-between gap-2">
                <span>Isolamento BD para módulos externos</span>
                <Badge
                  label={settings.strictModuleApiIsolation ? 'API Obrigatória' : 'Relaxado'}
                  tone="info"
                />
              </div>
            </div>
          </Card>

          <Card variant="outlined" padding="md">
            <h2 className="text-base font-semibold text-[#1F1F1F] mb-3">
              Estado das integrações
            </h2>
            <div className="space-y-2.5">
              {integrations.map((intg) => (
                <div
                  key={intg.id}
                  className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[#EEF2F7] last:border-0"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-[#1F1F1F] truncate">{intg.name}</div>
                    <div className="text-[#444746] font-mono text-[11px] truncate">
                      {intg.endpointPreview}
                    </div>
                  </div>
                  <Badge
                    label={
                      intg.status === 'operacional'
                        ? 'Operacional'
                        : intg.status === 'planeado'
                          ? 'Planeado'
                          : 'Inativo'
                    }
                    tone={
                      intg.status === 'operacional'
                        ? 'success'
                        : intg.status === 'planeado'
                          ? 'info'
                          : 'neutral'
                    }
                  />
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Button
                variant="outlined"
                size="sm"
                fullWidth
                leadingIcon={<Activity className="w-4 h-4" />}
                onClick={() => onNavigate('integrations')}
              >
                Consultar camada de APIs
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
