import React, { useMemo, useState } from 'react';
import { Blocks, Network, ShieldCheck } from 'lucide-react';
import type {
  ContextualHelpEntry,
  CoreRouteId,
  HowToGuide,
  IntegrationRecord,
} from '../../packages/types/index';
import {
  AlertBanner,
  Badge,
  PageHeader,
  Table,
  type TableColumn,
} from '@clique/design-system';

interface IntegrationsPageProps {
  integrations: IntegrationRecord[];
  help: ContextualHelpEntry;
  helpGuides?: HowToGuide[];
  completedGuideSteps?: Record<string, string[]>;
  onOpenHowToCenter?: (guideId?: string) => void;
  onNavigate: (route: CoreRouteId) => void;
}

export const IntegrationsPage: React.FC<IntegrationsPageProps> = ({
  integrations,
  help,
  helpGuides,
  completedGuideSteps,
  onOpenHowToCenter,
  onNavigate,
}) => {
  const [protocolFilter, setProtocolFilter] = useState<string>('todos');

  const filtered = useMemo(
    () =>
      protocolFilter === 'todos'
        ? integrations
        : integrations.filter((i) => i.protocol === protocolFilter),
    [integrations, protocolFilter],
  );

  const columns: TableColumn<IntegrationRecord>[] = [
    {
      key: 'name',
      header: 'Canal / Contrato',
      render: (item) => (
        <div className="min-w-[220px]">
          <div className="font-medium text-[#1F1F1F]">{item.name}</div>
          <p className="text-xs text-[#444746] mt-0.5 max-w-md">{item.description}</p>
        </div>
      ),
    },
    {
      key: 'protocol',
      header: 'Protocolo',
      render: (item) => <span className="text-sm text-[#1F1F1F]">{item.protocol}</span>,
    },
    {
      key: 'endpoint',
      header: 'Contrato de rota',
      render: (item) => (
        <code className="font-mono text-xs text-[#041E49] bg-[#F3F6FC] px-2 py-1 rounded-md">
          {item.endpointPreview}
        </code>
      ),
    },
    {
      key: 'owner',
      header: 'Responsável',
      render: (item) => <span className="text-sm text-[#444746]">{item.ownerModule}</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      render: (item) => (
        <Badge
          label={
            item.status === 'operacional'
              ? 'Operacional'
              : item.status === 'planeado'
                ? 'Planeado'
                : 'Inativo'
          }
          tone={
            item.status === 'operacional'
              ? 'success'
              : item.status === 'planeado'
                ? 'info'
                : 'neutral'
          }
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        moduleKey="integrations"
        title="Camada de Integrações & APIs"
        description="Fronteira oficial de comunicação entre módulos internos, parceiros externos e o Core Clique SG."
        metadata={[
          `${integrations.length} contratos registados`,
          'Acesso exclusivo via API Gateway',
        ]}
        help={help}
        helpGuides={helpGuides}
        completedGuideSteps={completedGuideSteps}
        onOpenHowToCenter={onOpenHowToCenter}
        actions={[
          {
            id: 'int-all',
            label: 'Todos os protocolos',
            icon: <Network className="w-4 h-4" />,
            onClick: () => setProtocolFilter('todos'),
          },
          {
            id: 'int-modules',
            label: 'Ver módulos ligados',
            icon: <Blocks className="w-4 h-4" />,
            onClick: () => onNavigate('modules'),
          },
        ]}
        optionsMenuItems={[
          {
            id: 'p-all',
            label: 'Todos os protocolos',
            active: protocolFilter === 'todos',
            onSelect: () => setProtocolFilter('todos'),
          },
          {
            id: 'p-rest',
            label: 'REST / OpenAPI',
            active: protocolFilter === 'REST / OpenAPI',
            onSelect: () => setProtocolFilter('REST / OpenAPI'),
          },
          {
            id: 'p-wh',
            label: 'Webhook Assinado',
            active: protocolFilter === 'Webhook Assinado',
            onSelect: () => setProtocolFilter('Webhook Assinado'),
          },
          {
            id: 'p-bus',
            label: 'Event Bus Interno',
            active: protocolFilter === 'Event Bus Interno',
            onSelect: () => setProtocolFilter('Event Bus Interno'),
          },
          {
            id: 'p-lan',
            label: 'Sincronização LAN',
            active: protocolFilter === 'Sincronização LAN',
            onSelect: () => setProtocolFilter('Sincronização LAN'),
          },
        ]}
      />

      <AlertBanner
        tone="info"
        title="Princípio de isolamento de dados"
        description="Nenhum módulo externo pode aceder diretamente às tabelas do Core. Todas as leituras e escritas serão mediadas pelo Core API Gateway após autenticação e validação de permissões no servidor."
        action={<ShieldCheck className="w-5 h-5 text-[#0B57D0]" aria-hidden="true" />}
      />

      <Table
        caption="Contratos da camada de integrações"
        columns={columns}
        data={filtered}
        rowKey={(i) => i.id}
      />
    </div>
  );
};
