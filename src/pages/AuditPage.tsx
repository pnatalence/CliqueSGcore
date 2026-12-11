import React, { useMemo, useState } from 'react';
import { FileCheck2, Settings } from 'lucide-react';
import type {
  AuditEntry,
  ContextualHelpEntry,
  CoreRouteId,
  HowToGuide,
} from '../../packages/types/index';
import {
  AlertBanner,
  Badge,
  PageHeader,
  Table,
  type TableColumn,
} from '@clique/design-system';

interface AuditPageProps {
  auditLogs: AuditEntry[];
  help: ContextualHelpEntry;
  helpGuides?: HowToGuide[];
  completedGuideSteps?: Record<string, string[]>;
  onOpenHowToCenter?: (guideId?: string) => void;
  onNavigate: (route: CoreRouteId) => void;
}

export const AuditPage: React.FC<AuditPageProps> = ({
  auditLogs,
  help,
  helpGuides,
  completedGuideSteps,
  onOpenHowToCenter,
  onNavigate,
}) => {
  const [originFilter, setOriginFilter] = useState<'todos' | 'sessao_local' | 'registo_demonstracao'>(
    'todos',
  );

  const filteredLogs = useMemo(
    () =>
      originFilter === 'todos'
        ? auditLogs
        : auditLogs.filter((entry) => entry.origin === originFilter),
    [auditLogs, originFilter],
  );

  const columns: TableColumn<AuditEntry>[] = [
    {
      key: 'timestamp',
      header: 'Data / Hora',
      render: (entry) => (
        <span className="font-mono text-xs tabular-nums text-[#444746] whitespace-nowrap">
          {entry.timestamp}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Ação',
      render: (entry) => (
        <div className="font-medium text-[#1F1F1F]">{entry.action}</div>
      ),
    },
    {
      key: 'target',
      header: 'Alvo',
      render: (entry) => <span className="text-sm text-[#444746]">{entry.target}</span>,
    },
    {
      key: 'actor',
      header: 'Origem / Agente',
      render: (entry) => <span className="text-sm text-[#1F1F1F]">{entry.actorName}</span>,
    },
    {
      key: 'origin',
      header: 'Tipo de registo',
      render: (entry) => (
        <Badge
          label={entry.origin === 'sessao_local' ? 'Sessão atual' : 'Demonstração'}
          tone={entry.origin === 'sessao_local' ? 'info' : 'neutral'}
        />
      ),
    },
    {
      key: 'severity',
      header: 'Severidade',
      render: (entry) => (
        <Badge
          label={
            entry.severity === 'critico'
              ? 'Crítico'
              : entry.severity === 'aviso'
                ? 'Aviso'
                : 'Informativo'
          }
          tone={
            entry.severity === 'critico'
              ? 'error'
              : entry.severity === 'aviso'
                ? 'warning'
                : 'success'
          }
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        moduleKey="audit"
        title="Auditoria do Core"
        description="Registo estruturado de acontecimentos administrativos. As alterações realizadas nesta sessão aparecem imediatamente no topo da lista."
        metadata={[
          `${auditLogs.length} eventos registados`,
          `${auditLogs.filter((l) => l.origin === 'sessao_local').length} nesta sessão`,
        ]}
        help={help}
        helpGuides={helpGuides}
        completedGuideSteps={completedGuideSteps}
        onOpenHowToCenter={onOpenHowToCenter}
        actions={[
          {
            id: 'aud-session',
            label:
              originFilter === 'sessao_local'
                ? 'Mostrar todos os eventos'
                : 'Filtrar sessão atual',
            icon: <FileCheck2 className="w-4 h-4" />,
            onClick: () =>
              setOriginFilter((prev) =>
                prev === 'sessao_local' ? 'todos' : 'sessao_local',
              ),
          },
          {
            id: 'aud-settings',
            label: 'Política de retenção',
            icon: <Settings className="w-4 h-4" />,
            onClick: () => onNavigate('settings'),
          },
        ]}
        optionsMenuItems={[
          {
            id: 'orig-all',
            label: 'Todos os registos',
            active: originFilter === 'todos',
            onSelect: () => setOriginFilter('todos'),
          },
          {
            id: 'orig-session',
            label: 'Apenas sessão atual',
            active: originFilter === 'sessao_local',
            onSelect: () => setOriginFilter('sessao_local'),
          },
          {
            id: 'orig-demo',
            label: 'Apenas registos iniciais demo',
            active: originFilter === 'registo_demonstracao',
            onSelect: () => setOriginFilter('registo_demonstracao'),
          },
        ]}
      />

      <AlertBanner
        tone="neutral"
        title="Rastreabilidade preparada para persistência imutável"
        description="Em produção, os registos de auditoria serão gravados no servidor (PostgreSQL) com identificação criptográfica da sessão autenticada."
      />

      <Table
        caption="Tabela de eventos de auditoria"
        columns={columns}
        data={filteredLogs}
        rowKey={(entry) => entry.id}
        emptyTitle="Nenhum evento para o filtro selecionado"
        emptyDescription="Realize uma operação (ex.: criar organização ou alternar módulo) para gerar eventos nesta sessão."
      />
    </div>
  );
};
