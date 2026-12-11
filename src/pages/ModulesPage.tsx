import React, { useMemo, useState } from 'react';
import {
  Blocks,
  FileCode2,
  Network,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  CORE_VERSION,
  type ContextualHelpEntry,
  type CoreRouteId,
  type HowToGuide,
  type LicenseType,
  type ModuleCategory,
  type ModuleManifest,
  type ModuleStatus,
} from '../../packages/types/index';
import {
  evaluateModuleCompatibility,
  filterModules,
  findActiveDependents,
} from '../../packages/module-sdk/index';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  EmptyState,
  Input,
  MetadataLine,
  PageHeader,
  Switch,
  Tabs,
  type StatusTone,
} from '@clique/design-system';

interface ModulesPageProps {
  modules: ModuleManifest[];
  help: ContextualHelpEntry;
  helpGuides?: HowToGuide[];
  completedGuideSteps?: Record<string, string[]>;
  onOpenHowToCenter?: (guideId?: string) => void;
  onToggleModule: (moduleId: string) => void;
  onNavigate: (route: CoreRouteId, moduleId?: string) => void;
}

const CATEGORY_LABELS: Record<ModuleCategory | 'todos', string> = {
  todos: 'Todos',
  oficiais: 'Oficiais',
  externos: 'Externos',
  transversais: 'Transversais',
  especializados: 'Especializados',
};

const STATUS_META: Record<ModuleStatus, { label: string; tone: StatusTone }> = {
  instalado: { label: 'Instalado', tone: 'success' },
  disponivel: { label: 'Disponível', tone: 'info' },
  desativado: { label: 'Desativado', tone: 'neutral' },
  atualizacao_disponivel: { label: 'Atualização disponível', tone: 'warning' },
  incompativel: { label: 'Incompatível', tone: 'error' },
};

const LICENSE_LABELS: Record<LicenseType, string> = {
  core_incluido: 'Incluído no Core',
  subscricao_mensal: 'Subscrição mensal',
  licenca_perpetua: 'Licença perpétua',
  parceiro_externo: 'Licença de parceiro',
};

export const ModulesPage: React.FC<ModulesPageProps> = ({
  modules,
  help,
  helpGuides,
  completedGuideSteps,
  onOpenHowToCenter,
  onToggleModule,
  onNavigate,
}) => {
  const [category, setCategory] = useState<ModuleCategory | 'todos'>('todos');
  const [statusFilter, setStatusFilter] = useState<ModuleStatus | 'todos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedModule, setInspectedModule] = useState<ModuleManifest | null>(null);
  const [pendingToggleModule, setPendingToggleModule] = useState<ModuleManifest | null>(null);
  const [dependencyBlocker, setDependencyBlocker] = useState<{
    module: ModuleManifest;
    dependents: ModuleManifest[];
  } | null>(null);

  const filteredModules = useMemo(
    () =>
      filterModules(modules, {
        category,
        status: statusFilter,
        query: searchQuery,
      }),
    [modules, category, statusFilter, searchQuery],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<ModuleCategory | 'todos', number> = {
      todos: modules.length,
      oficiais: 0,
      externos: 0,
      transversais: 0,
      especializados: 0,
    };
    modules.forEach((m) => {
      counts[m.category] += 1;
    });
    return counts;
  }, [modules]);

  const handleRequestToggle = (mod: ModuleManifest) => {
    const isCurrentlyActive =
      mod.status === 'instalado' || mod.status === 'atualizacao_disponivel';
    if (isCurrentlyActive) {
      const dependents = findActiveDependents(mod.id, modules);
      if (dependents.length > 0) {
        setDependencyBlocker({ module: mod, dependents });
        return;
      }
    }
    setPendingToggleModule(mod);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        moduleKey="modules"
        title="Gestão de Módulos"
        description="Catálogo demonstrativo de módulos oficiais, externos, transversais e especializados preparados para a arquitetura SDK do Clique SG."
        metadata={[
          `${modules.length} registos no catálogo (demo)`,
          `Core v${CORE_VERSION}`,
          'Execução externa desativada',
        ]}
        help={help}
        helpGuides={helpGuides}
        completedGuideSteps={completedGuideSteps}
        onOpenHowToCenter={onOpenHowToCenter}
        actions={[
          {
            id: 'mod-all',
            label: 'Ver todos os módulos',
            icon: <Blocks className="w-4 h-4" />,
            onClick: () => {
              setCategory('todos');
              setStatusFilter('todos');
              setSearchQuery('');
            },
          },
          {
            id: 'mod-integrations',
            label: 'Camada de integrações',
            icon: <Network className="w-4 h-4" />,
            onClick: () => onNavigate('integrations'),
          },
        ]}
        optionsMenuItems={[
          {
            id: 'st-all',
            label: 'Todos os estados',
            active: statusFilter === 'todos',
            onSelect: () => setStatusFilter('todos'),
          },
          ...(Object.keys(STATUS_META) as ModuleStatus[]).map((st) => ({
            id: `st-${st}`,
            label: STATUS_META[st].label,
            active: statusFilter === st,
            onSelect: () => setStatusFilter(st),
          })),
        ]}
      />

      <AlertBanner
        tone="info"
        title="Registos demonstrativos de arquitetura modular"
        description="Nesta primeira etapa, não há instalação nem execução de código externo. Módulos marcados como «Instalado», «Desativado» ou «Atualização disponível» permitem validar transições de estado e verificação de dependências do Core."
      />

      <Tabs
        ariaLabel="Categorias de módulos"
        activeId={category}
        onChange={setCategory}
        items={(Object.keys(CATEGORY_LABELS) as (ModuleCategory | 'todos')[]).map((cat) => ({
          id: cat,
          label: CATEGORY_LABELS[cat],
          count: categoryCounts[cat],
        }))}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 max-w-md">
          <Input
            label="Pesquisar catálogo de módulos"
            placeholder="Nome, fornecedor ou identificador..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leadingIcon={<Search className="w-4 h-4" />}
          />
        </div>
        {statusFilter !== 'todos' && (
          <Button variant="text" size="sm" onClick={() => setStatusFilter('todos')}>
            Limpar filtro de estado ({STATUS_META[statusFilter].label})
          </Button>
        )}
      </div>

      {filteredModules.length === 0 ? (
        <EmptyState
          title="Nenhum módulo corresponde aos filtros selecionados"
          description="Altere a categoria, o estado ou o termo de pesquisa para voltar a listar os módulos demonstrativos."
          action={
            <Button
              variant="tonal"
              onClick={() => {
                setCategory('todos');
                setStatusFilter('todos');
                setSearchQuery('');
              }}
            >
              Repor filtros
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredModules.map((mod) => {
            const statusInfo = STATUS_META[mod.status];
            const compatReport = evaluateModuleCompatibility(mod, CORE_VERSION);
            const isToggleable =
              mod.status === 'instalado' ||
              mod.status === 'desativado' ||
              mod.status === 'atualizacao_disponivel';
            const isActive =
              mod.status === 'instalado' || mod.status === 'atualizacao_disponivel';

            return (
              <Card
                key={mod.id}
                variant="outlined"
                padding="md"
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <MetadataLine
                        items={[
                          CATEGORY_LABELS[mod.category],
                          mod.vendor,
                          `v${mod.version}`,
                        ]}
                      />
                      <h2 className="text-base font-semibold text-[#1F1F1F] mt-1">
                        {mod.name}
                      </h2>
                    </div>
                    <Badge label={statusInfo.label} tone={statusInfo.tone} />
                  </div>

                  <p className="text-sm text-[#444746] leading-relaxed">{mod.description}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#EEF2F7] text-xs">
                    <div>
                      <span className="text-[#444746]">Compatibilidade: </span>
                      <span className="font-medium text-[#1F1F1F] tabular-nums">
                        Core ≥ v{mod.compatibility.minCoreVersion}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#444746]">Licença: </span>
                      <span className="font-medium text-[#1F1F1F]">
                        {LICENSE_LABELS[mod.licenseType]}
                      </span>
                    </div>
                  </div>

                  {!compatReport.compatible && (
                    <div className="rounded-xl bg-[#FCE8E6] text-[#8C1D18] px-3 py-2 text-xs">
                      {compatReport.reasons.join(' ')}
                    </div>
                  )}

                  {mod.latestAvailableVersion && (
                    <div className="rounded-xl bg-[#FEF7E0] text-[#6B3F00] px-3 py-2 text-xs">
                      Nova versão demonstrativa assinalada: v{mod.latestAvailableVersion} (instalação de pacotes não implementada nesta etapa).
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#EEF2F7] flex flex-wrap items-center justify-between gap-3">
                  <Button
                    variant="outlined"
                    size="sm"
                    leadingIcon={<FileCode2 className="w-4 h-4" />}
                    onClick={() => setInspectedModule(mod)}
                  >
                    Ver manifesto SDK
                  </Button>

                  {isToggleable ? (
                    <Switch
                      label={isActive ? 'Ativo no Core' : 'Desativado'}
                      checked={isActive}
                      onChange={() => handleRequestToggle(mod)}
                    />
                  ) : (
                    <span className="text-xs text-[#444746]">
                      {mod.status === 'disponivel'
                        ? 'Catálogo demonstrativo (Clique Store futura)'
                        : 'Incompatível com esta versão'}
                    </span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Inspetor de Manifesto SDK */}
      <Dialog
        open={Boolean(inspectedModule)}
        onClose={() => setInspectedModule(null)}
        title={inspectedModule ? `Manifesto SDK · ${inspectedModule.name}` : ''}
        subtitle={
          inspectedModule
            ? `${inspectedModule.id} · ${inspectedModule.vendor} · v${inspectedModule.version}`
            : ''
        }
        size="lg"
        footer={
          <>
            {inspectedModule &&
              (inspectedModule.status === 'instalado' ||
                inspectedModule.status === 'atualizacao_disponivel') && (
                <Button
                  variant="outlined"
                  onClick={() => {
                    const targetId = inspectedModule.id;
                    setInspectedModule(null);
                    onNavigate('module-contract', targetId);
                  }}
                >
                  Abrir vista de contrato
                </Button>
              )}
            <Button variant="tonal" onClick={() => setInspectedModule(null)}>
              Fechar
            </Button>
          </>
        }
      >
        {inspectedModule && (
          <div className="space-y-5 text-sm">
            <div className="rounded-2xl bg-[#E8F0FE] border border-[#C2D7FA] px-4 py-3 flex items-start gap-3 text-xs text-[#041E49]">
              <ShieldCheck className="w-4 h-4 text-[#0B57D0] mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <strong>Política de acesso à base de dados:</strong>{' '}
                <code className="font-mono">{inspectedModule.databaseAccessPolicy}</code> — O módulo não possui ligação direta à base de dados do Core.
              </span>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#444746] mb-2">
                Permissões declaradas ({inspectedModule.permissions.length})
              </h3>
              {inspectedModule.permissions.length === 0 ? (
                <p className="text-xs text-[#444746]">Nenhuma permissão declarada.</p>
              ) : (
                <ul className="space-y-2">
                  {inspectedModule.permissions.map((perm) => (
                    <li
                      key={perm.scope}
                      className="rounded-xl border border-[#DDE3EA] px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div>
                        <code className="text-xs font-mono text-[#041E49]">{perm.scope}</code>
                        <div className="text-xs text-[#444746] mt-0.5">{perm.description}</div>
                      </div>
                      <Badge label={perm.accessLevel} tone="info" />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#444746] mb-2">
                Operações autorizadas via API ({inspectedModule.operations.length})
              </h3>
              {inspectedModule.operations.length === 0 ? (
                <p className="text-xs text-[#444746]">
                  Nenhuma operação de API registada neste manifesto demonstrativo.
                </p>
              ) : (
                <ul className="space-y-2">
                  {inspectedModule.operations.map((op) => (
                    <li
                      key={op.id}
                      className="rounded-xl border border-[#DDE3EA] px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#0B57D0]">
                          {op.method}
                        </span>
                        <code className="font-mono text-xs text-[#1F1F1F]">{op.apiPath}</code>
                      </div>
                      <div className="text-xs text-[#444746] mt-1">
                        {op.label} — {op.description}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingToggleModule)}
        onClose={() => setPendingToggleModule(null)}
        onConfirm={() => {
          if (pendingToggleModule) onToggleModule(pendingToggleModule.id);
        }}
        title={
          pendingToggleModule &&
          (pendingToggleModule.status === 'instalado' ||
            pendingToggleModule.status === 'atualizacao_disponivel')
            ? 'Desativar módulo na sessão?'
            : 'Reativar módulo na sessão?'
        }
        description={
          pendingToggleModule
            ? `Confirma a alteração de estado do módulo «${pendingToggleModule.name}»? A navegação lateral será atualizada automaticamente.`
            : ''
        }
        tone={
          pendingToggleModule &&
          (pendingToggleModule.status === 'instalado' ||
            pendingToggleModule.status === 'atualizacao_disponivel')
            ? 'danger'
            : 'primary'
        }
        confirmLabel="Confirmar alteração"
      />

      <Dialog
        open={Boolean(dependencyBlocker)}
        onClose={() => setDependencyBlocker(null)}
        title="Não é possível desativar este módulo"
        subtitle="Existem módulos ativos que dependem deste contrato."
        size="sm"
        footer={
          <Button variant="tonal" onClick={() => setDependencyBlocker(null)}>
            Compreendido
          </Button>
        }
      >
        {dependencyBlocker && (
          <div className="space-y-3 text-sm text-[#444746]">
            <p>
              O módulo <strong>{dependencyBlocker.module.name}</strong> é exigido pelos seguintes módulos ativos:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-[#1F1F1F]">
              {dependencyBlocker.dependents.map((dep) => (
                <li key={dep.id}>{dep.name}</li>
              ))}
            </ul>
            <p className="text-xs">
              Desative primeiro os módulos dependentes antes de desativar este módulo base.
            </p>
          </div>
        )}
      </Dialog>
    </div>
  );
};
