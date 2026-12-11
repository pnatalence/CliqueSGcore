import React from 'react';
import { ArrowLeft, Blocks, ShieldCheck } from 'lucide-react';
import type {
  ContextualHelpEntry,
  CoreRouteId,
  HowToGuide,
  ModuleManifest,
} from '../../packages/types/index';
import {
  AlertBanner,
  Badge,
  Card,
  MetadataLine,
  PageHeader,
} from '@clique/design-system';

interface ModuleContractPageProps {
  module: ModuleManifest;
  help: ContextualHelpEntry;
  helpGuides?: HowToGuide[];
  completedGuideSteps?: Record<string, string[]>;
  onOpenHowToCenter?: (guideId?: string) => void;
  onNavigate: (route: CoreRouteId) => void;
}

export const ModuleContractPage: React.FC<ModuleContractPageProps> = ({
  module,
  help,
  helpGuides,
  completedGuideSteps,
  onOpenHowToCenter,
  onNavigate,
}) => (
  <div className="space-y-6">
    <PageHeader
      moduleKey="module-contract"
      title={module.name}
      description={module.description}
      metadata={[
        `Fornecedor: ${module.vendor}`,
        `Versão ${module.version}`,
        `Categoria: ${module.category}`,
      ]}
      help={help}
      helpGuides={helpGuides}
      completedGuideSteps={completedGuideSteps}
      onOpenHowToCenter={onOpenHowToCenter}
      actions={[
        {
          id: 'back-modules',
          label: 'Voltar a Módulos',
          icon: <ArrowLeft className="w-4 h-4" />,
          onClick: () => onNavigate('modules'),
        },
        {
          id: 'go-overview',
          label: 'Visão geral do Core',
          icon: <Blocks className="w-4 h-4" />,
          onClick: () => onNavigate('overview'),
        },
      ]}
    />

    <AlertBanner
      tone="info"
      title="Espaço reservado na navegação para módulo instalado"
      description="Esta vista comprova que a navegação lateral do Core regista automaticamente módulos ativos sem reconstruir a plataforma. A interface funcional deste módulo será desenvolvida numa etapa dedicada."
    />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card variant="outlined" padding="md" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#1F1F1F]">
            Contrato de Segurança & Permissões
          </h2>
          <Badge label="API Gateway Only" tone="info" />
        </div>
        <MetadataLine
          items={[
            `ID: ${module.id}`,
            `Core mínimo: v${module.compatibility.minCoreVersion}`,
          ]}
        />
        <div className="pt-2 space-y-2">
          {module.permissions.map((perm) => (
            <div
              key={perm.scope}
              className="rounded-xl bg-[#F8FAFD] border border-[#DDE3EA] px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <div>
                <code className="text-xs font-mono text-[#041E49]">{perm.scope}</code>
                <div className="text-xs text-[#444746] mt-0.5">{perm.description}</div>
              </div>
              <Badge label={perm.accessLevel} tone="neutral" />
            </div>
          ))}
        </div>
      </Card>

      <Card variant="outlined" padding="md" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#1F1F1F]">
            Operações Declaradas ({module.operations.length})
          </h2>
          <ShieldCheck className="w-5 h-5 text-[#0B57D0]" aria-hidden="true" />
        </div>
        {module.operations.length === 0 ? (
          <p className="text-sm text-[#444746]">
            Nenhuma operação de API exposta nesta pré-visualização.
          </p>
        ) : (
          <div className="space-y-2">
            {module.operations.map((op) => (
              <div
                key={op.id}
                className="rounded-xl bg-[#F8FAFD] border border-[#DDE3EA] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#0B57D0]">
                    {op.method}
                  </span>
                  <code className="font-mono text-xs text-[#1F1F1F]">{op.apiPath}</code>
                </div>
                <div className="text-xs text-[#444746] mt-1">{op.description}</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  </div>
);
