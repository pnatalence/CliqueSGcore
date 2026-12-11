import type {
  AppNotificationItem,
  AuditEntry,
  ContextualHelpEntry,
  CoreRouteId,
  CoreSettings,
  CoreUser,
  IntegrationRecord,
  ModuleManifest,
  Organization,
} from '../../packages/types/index';

export const DEMO_ORGANIZATIONS: Organization[] = [
  {
    id: 'org-pn-academia',
    name: 'Academia PN Clique',
    slug: 'academia-pn-clique',
    taxId: 'PT509441280',
    sector: 'formacao',
    deploymentProfile: 'cloud',
    contactEmail: 'operacoes@academiapnclique.demo',
    country: 'Portugal',
    status: 'ativa',
    createdAt: '2026-01-14',
    isDemo: true,
  },
  {
    id: 'org-clinica-atlantico',
    name: 'Clínica Atlântico Norte',
    slug: 'clinica-atlantico-norte',
    taxId: 'PT512890341',
    sector: 'saude',
    deploymentProfile: 'offline_lan',
    contactEmail: 'sistemas@clinicaatlantico.demo',
    country: 'Portugal',
    status: 'ativa',
    createdAt: '2026-02-03',
    isDemo: true,
  },
  {
    id: 'org-grupo-tagus',
    name: 'Grupo Tagus Serviços',
    slug: 'grupo-tagus-servicos',
    taxId: 'PT504771902',
    sector: 'empresa',
    deploymentProfile: 'offline_individual',
    contactEmail: 'administracao@grupotagus.demo',
    country: 'Portugal',
    status: 'em_preparacao',
    createdAt: '2026-03-19',
    isDemo: true,
  },
];

export const DEMO_USERS: CoreUser[] = [
  {
    id: 'usr-01',
    fullName: 'Helena Vasconcelos',
    email: 'helena.vasconcelos@pnclique.demo',
    role: 'administrador_core',
    organizationId: 'org-pn-academia',
    status: 'ativo',
    department: 'Arquitetura & Core',
    lastActivityLabel: 'Registo demonstrativo · hoje às 09:42',
    isDemo: true,
  },
  {
    id: 'usr-02',
    fullName: 'Diogo Mendonça',
    email: 'diogo.mendonca@pnclique.demo',
    role: 'gestor_organizacao',
    organizationId: 'org-pn-academia',
    status: 'ativo',
    department: 'Coordenação Pedagógica',
    lastActivityLabel: 'Registo demonstrativo · ontem às 17:15',
    isDemo: true,
  },
  {
    id: 'usr-03',
    fullName: 'Inês Carvalhal',
    email: 'ines.carvalhal@pnclique.demo',
    role: 'operador',
    organizationId: 'org-pn-academia',
    status: 'ativo',
    department: 'Secretaria Técnica',
    lastActivityLabel: 'Registo demonstrativo · há 2 dias',
    isDemo: true,
  },
  {
    id: 'usr-04',
    fullName: 'Rui Magalhães',
    email: 'rui.magalhaes@clinicaatlantico.demo',
    role: 'gestor_organizacao',
    organizationId: 'org-clinica-atlantico',
    status: 'ativo',
    department: 'Direção Clínica',
    lastActivityLabel: 'Registo demonstrativo · hoje às 08:10',
    isDemo: true,
  },
  {
    id: 'usr-05',
    fullName: 'Beatriz Azevedo',
    email: 'beatriz.azevedo@clinicaatlantico.demo',
    role: 'auditor',
    organizationId: 'org-clinica-atlantico',
    status: 'pendente',
    department: 'Conformidade & Qualidade',
    lastActivityLabel: 'Registo demonstrativo · pendente de ativação',
    isDemo: true,
  },
  {
    id: 'usr-06',
    fullName: 'Tiago Nogueira',
    email: 'tiago.nogueira@grupotagus.demo',
    role: 'operador',
    organizationId: 'org-grupo-tagus',
    status: 'inativo',
    department: 'Operações Internas',
    lastActivityLabel: 'Registo demonstrativo · inativo',
    isDemo: true,
  },
];

export const DEMO_MODULES: ModuleManifest[] = [
  {
    id: 'mod-identidade-portal',
    name: 'Portal de Identidade & Sessões',
    description:
      'Camada transversal preparada para políticas de autenticação multi-organização, SSO e controlo de sessões.',
    vendor: 'PN Clique',
    version: '0.1.0',
    category: 'oficiais',
    status: 'instalado',
    licenseType: 'core_incluido',
    compatibility: {
      minCoreVersion: '0.1.0',
      supportedModes: ['cloud', 'offline_lan', 'offline_individual'],
    },
    dependencies: [],
    permissions: [
      {
        scope: 'core.sessions.read',
        description: 'Consultar sessões ativas da organização.',
        accessLevel: 'leitura',
      },
      {
        scope: 'core.policies.manage',
        description: 'Configurar regras de expiração de sessão.',
        accessLevel: 'administracao',
      },
    ],
    operations: [
      {
        id: 'op-list-policies',
        label: 'Listar políticas de sessão',
        method: 'GET',
        apiPath: '/api/v1/core/identity/policies',
        description: 'Devolve as regras ativas através do CoreServiceGateway.',
      },
    ],
    settingsSchema: [
      {
        key: 'enforceMfa',
        label: 'Exigir segundo fator em perfis administrativos',
        type: 'boolean',
        defaultValue: true,
        description: 'Ativa verificação adicional quando o serviço de autenticação estiver ligado.',
      },
    ],
    databaseAccessPolicy: 'api_gateway_only',
    isDemo: true,
  },
  {
    id: 'mod-documentos-centro',
    name: 'Arquivo Documental Transversal',
    description:
      'Estrutura transversal para catalogação, versionamento e metadados de documentos organizacionais.',
    vendor: 'PN Clique',
    version: '0.2.0',
    latestAvailableVersion: '0.3.0',
    category: 'transversais',
    status: 'atualizacao_disponivel',
    licenseType: 'core_incluido',
    compatibility: {
      minCoreVersion: '0.1.0',
      supportedModes: ['cloud', 'offline_lan'],
    },
    dependencies: [
      {
        moduleId: 'mod-identidade-portal',
        minVersion: '0.1.0',
        required: true,
      },
    ],
    permissions: [
      {
        scope: 'documents.metadata.read',
        description: 'Ler índices e metadados de ficheiros.',
        accessLevel: 'leitura',
      },
      {
        scope: 'documents.metadata.write',
        description: 'Registar novas revisões documentais.',
        accessLevel: 'escrita',
      },
    ],
    operations: [
      {
        id: 'op-register-doc',
        label: 'Registar documento indexado',
        method: 'POST',
        apiPath: '/api/v1/modules/documents/index',
        description: 'Regista metadados sem acesso direto às tabelas do Core.',
      },
    ],
    settingsSchema: [
      {
        key: 'storageTarget',
        label: 'Destino de armazenamento previsto',
        type: 'select',
        defaultValue: 'local_volume',
        description: 'Define se o armazenamento usa volume local LAN ou objeto remoto.',
      },
    ],
    databaseAccessPolicy: 'api_gateway_only',
    isDemo: true,
  },
  {
    id: 'mod-notificacoes-omnicanal',
    name: 'Central de Comunicações',
    description:
      'Motor transversal de modelos de aviso, fila de envio por e-mail e notificações internas.',
    vendor: 'PN Clique',
    version: '0.1.4',
    category: 'transversais',
    status: 'instalado',
    licenseType: 'subscricao_mensal',
    compatibility: {
      minCoreVersion: '0.1.0',
      supportedModes: ['cloud', 'offline_lan', 'offline_individual'],
    },
    dependencies: [],
    permissions: [
      {
        scope: 'notifications.dispatch',
        description: 'Submeter mensagens para a fila autorizada do Core.',
        accessLevel: 'escrita',
      },
    ],
    operations: [
      {
        id: 'op-queue-message',
        label: 'Colocar mensagem em fila',
        method: 'POST',
        apiPath: '/api/v1/modules/communications/queue',
        description: 'Agenda envio assíncrono respeitando limites da organização.',
      },
    ],
    settingsSchema: [],
    databaseAccessPolicy: 'api_gateway_only',
    isDemo: true,
  },
  {
    id: 'mod-formacao-core',
    name: 'Gestão de Formação Profissional',
    description:
      'Registo demonstrativo do futuro módulo especializado para centros de formação, turmas e certificação.',
    vendor: 'PN Clique',
    version: '0.0.1-preview',
    category: 'especializados',
    status: 'disponivel',
    licenseType: 'subscricao_mensal',
    compatibility: {
      minCoreVersion: '0.1.0',
      supportedModes: ['cloud', 'offline_lan'],
    },
    dependencies: [
      {
        moduleId: 'mod-documentos-centro',
        minVersion: '0.2.0',
        required: true,
      },
    ],
    permissions: [
      {
        scope: 'training.cohorts.manage',
        description: 'Gerir planos curriculares e turmas via API.',
        accessLevel: 'escrita',
      },
    ],
    operations: [
      {
        id: 'op-list-courses',
        label: 'Consultar catálogo formativo',
        method: 'GET',
        apiPath: '/api/v1/modules/training/courses',
        description: 'Disponibiliza catálogo previsto para a fase de módulos setoriais.',
      },
    ],
    settingsSchema: [],
    databaseAccessPolicy: 'api_gateway_only',
    isDemo: true,
  },
  {
    id: 'mod-saude-clinica',
    name: 'Agenda Clínica & Utentes',
    description:
      'Registo demonstrativo do futuro módulo especializado para clínicas, escalas médicas e admissões.',
    vendor: 'PN Clique',
    version: '0.0.1-preview',
    category: 'especializados',
    status: 'disponivel',
    licenseType: 'licenca_perpetua',
    compatibility: {
      minCoreVersion: '0.1.0',
      supportedModes: ['cloud', 'offline_lan'],
    },
    dependencies: [],
    permissions: [
      {
        scope: 'clinical.appointments.read',
        description: 'Consultar agenda de consultas autorizada.',
        accessLevel: 'leitura',
      },
    ],
    operations: [],
    settingsSchema: [],
    databaseAccessPolicy: 'api_gateway_only',
    isDemo: true,
  },
  {
    id: 'mod-conector-erp-iberia',
    name: 'Conector Fiscal & ERP Ibérico',
    description:
      'Módulo externo certificado para sincronização contabilística e exportação SAF-T através da camada de APIs.',
    vendor: 'Ibéria Sistemas Parceiros, Lda.',
    version: '1.2.0',
    category: 'externos',
    status: 'desativado',
    licenseType: 'parceiro_externo',
    compatibility: {
      minCoreVersion: '0.1.0',
      supportedModes: ['cloud', 'offline_lan'],
    },
    dependencies: [
      {
        moduleId: 'mod-identidade-portal',
        minVersion: '0.1.0',
        required: true,
      },
    ],
    permissions: [
      {
        scope: 'integrations.webhooks.subscribe',
        description: 'Subscrever eventos de faturação autorizados.',
        accessLevel: 'leitura',
      },
    ],
    operations: [
      {
        id: 'op-sync-ledger',
        label: 'Exportar lote contabilístico',
        method: 'POST',
        apiPath: '/api/v1/external/erp-iberia/sync',
        description: 'Comunica exclusivamente via gateway autenticado.',
      },
    ],
    settingsSchema: [],
    databaseAccessPolicy: 'api_gateway_only',
    isDemo: true,
  },
  {
    id: 'mod-biometria-legado',
    name: 'Ponte Biométrica de Assiduidade',
    description:
      'Conector externo para terminais de picagem de ponto locais. Requer versão futura do Core.',
    vendor: 'KronoBridge Tech',
    version: '2.4.0',
    category: 'externos',
    status: 'incompativel',
    licenseType: 'parceiro_externo',
    compatibility: {
      minCoreVersion: '0.5.0',
      supportedModes: ['offline_lan'],
    },
    dependencies: [],
    permissions: [
      {
        scope: 'hardware.terminals.sync',
        description: 'Receber eventos de terminais em rede local.',
        accessLevel: 'escrita',
      },
    ],
    operations: [],
    settingsSchema: [],
    databaseAccessPolicy: 'api_gateway_only',
    isDemo: true,
  },
  {
    id: 'mod-relatorios-executivos',
    name: 'Construtor de Relatórios PDF/CSV',
    description:
      'Módulo oficial para geração uniforme de mapas operacionais respeitando o Clique Design System.',
    vendor: 'PN Clique',
    version: '0.1.2',
    category: 'oficiais',
    status: 'instalado',
    licenseType: 'core_incluido',
    compatibility: {
      minCoreVersion: '0.1.0',
      supportedModes: ['cloud', 'offline_lan', 'offline_individual'],
    },
    dependencies: [],
    permissions: [
      {
        scope: 'reports.export.execute',
        description: 'Gerar ficheiros a partir de vistas autorizadas.',
        accessLevel: 'leitura',
      },
    ],
    operations: [
      {
        id: 'op-render-report',
        label: 'Gerar mapa estruturado',
        method: 'POST',
        apiPath: '/api/v1/modules/reports/render',
        description: 'Consome apenas contratos de leitura aprovados pelo Core.',
      },
    ],
    settingsSchema: [],
    databaseAccessPolicy: 'api_gateway_only',
    isDemo: true,
  },
];

export const DEMO_INTEGRATIONS: IntegrationRecord[] = [
  {
    id: 'int-gateway-openapi',
    name: 'Core API Gateway (OpenAPI v1)',
    protocol: 'REST / OpenAPI',
    direction: 'bidirecional',
    status: 'planeado',
    ownerModule: 'Core Clique SG',
    endpointPreview: '/api/v1/gateway/*',
    description:
      'Ponto único autorizado para módulos internos e externos interagirem com o Core sem acesso direto à base de dados.',
    isDemo: true,
  },
  {
    id: 'int-webhooks-assinados',
    name: 'Expedidor de Webhooks Assinados',
    protocol: 'Webhook Assinado',
    direction: 'saida',
    status: 'planeado',
    ownerModule: 'Central de Comunicações',
    endpointPreview: '/api/v1/webhooks/dispatch',
    description:
      'Contrato para notificar sistemas parceiros com assinatura HMAC e fila de retentativas.',
    isDemo: true,
  },
  {
    id: 'int-event-bus',
    name: 'Barramento de Eventos do Core',
    protocol: 'Event Bus Interno',
    direction: 'bidirecional',
    status: 'operacional',
    ownerModule: 'Core Clique SG',
    endpointPreview: 'core.events.session',
    description:
      'Distribuição em memória nesta fase demonstrativa para registar ações estruturais no fluxo de auditoria.',
    isDemo: true,
  },
  {
    id: 'int-lan-sync',
    name: 'Agente de Replicação Offline LAN',
    protocol: 'Sincronização LAN',
    direction: 'bidirecional',
    status: 'inativo',
    ownerModule: 'Infraestrutura Híbrida',
    endpointPreview: 'lan://sync.local:8443',
    description:
      'Canal previsto para sincronização entre instâncias locais de rede e ambiente Cloud central.',
    isDemo: true,
  },
];

export const DEMO_AUDIT_ENTRIES: AuditEntry[] = [
  {
    id: 'aud-01',
    timestamp: '2026-12-10 09:42',
    actorName: 'Helena Vasconcelos (Demo)',
    organizationId: 'org-pn-academia',
    action: 'Inicialização da fundação Core',
    target: 'Clique SG v0.1.0',
    severity: 'info',
    origin: 'registo_demonstracao',
  },
  {
    id: 'aud-02',
    timestamp: '2026-12-10 09:15',
    actorName: 'Sistema de Compatibilidade',
    organizationId: 'org-pn-academia',
    action: 'Verificação de manifesto de módulo',
    target: 'Ponte Biométrica de Assiduidade (Incompatível)',
    severity: 'aviso',
    origin: 'registo_demonstracao',
  },
  {
    id: 'aud-03',
    timestamp: '2026-12-09 18:04',
    actorName: 'Rui Magalhães (Demo)',
    organizationId: 'org-clinica-atlantico',
    action: 'Alteração de perfil de implantação',
    target: 'Clínica Atlântico Norte · Offline LAN',
    severity: 'info',
    origin: 'registo_demonstracao',
  },
  {
    id: 'aud-04',
    timestamp: '2026-12-09 14:22',
    actorName: 'Helena Vasconcelos (Demo)',
    organizationId: 'org-pn-academia',
    action: 'Desativação controlada de conector',
    target: 'Conector Fiscal & ERP Ibérico',
    severity: 'info',
    origin: 'registo_demonstracao',
  },
];

export const INITIAL_CORE_SETTINGS: CoreSettings = {
  platformDisplayName: 'Clique SG — Core Empresarial',
  defaultLocale: 'pt-PT',
  timezone: 'Europe/Lisbon',
  targetDeploymentMode: 'cloud',
  aiAssistantReady: true,
  strictModuleApiIsolation: true,
  auditRetentionDays: 365,
  sessionTimeoutMinutes: 60,
};

export const INITIAL_NOTIFICATIONS: AppNotificationItem[] = [
  {
    id: 'notif-demo-mode',
    title: 'Ambiente de fundação demonstrativo',
    message:
      'Os registos apresentados nesta etapa são dados de demonstração em memória. Autenticação e PostgreSQL serão ligados nas etapas seguintes.',
    tone: 'info',
    timestampLabel: 'Aviso do sistema',
    read: false,
  },
  {
    id: 'notif-module-update',
    title: 'Atualização assinalada no catálogo demo',
    message:
      'O módulo "Arquivo Documental Transversal" apresenta a versão 0.3.0 disponível para avaliação de contrato.',
    tone: 'warning',
    timestampLabel: 'Catálogo',
    read: false,
  },
];

export const CONTEXTUAL_HELP_BY_ROUTE: Record<CoreRouteId, ContextualHelpEntry> = {
  overview: {
    routeId: 'overview',
    title: 'Ajuda Contextual · Visão geral do Core',
    summary:
      'Consolida o estado estrutural da instância Clique SG, métricas da organização ativa e acessos rápidos às áreas centrais.',
    purpose:
      'Permitir aos administradores confirmar rapidamente utilizadores, módulos ativos, integrações previstas e avisos importantes sem aceder diretamente a módulos setoriais.',
    keyControls: [
      {
        label: 'Seletor de Organização no Cabeçalho',
        explanation:
          'Permite alternar entre organizações demonstrativas e observar como os indicadores e listas contextualizadas se ajustam.',
      },
      {
        label: 'Botões de Ação no Topo',
        explanation:
          'Seguem o padrão obrigatório em formato pill pastel para iniciar tarefas frequentes com consistência visual.',
      },
    ],
    quickTips: [
      'Troque a organização no topo esquerdo para confirmar como as métricas de utilizadores se adaptam automaticamente.',
      'Clique em «Ver tudo» na Atividade recente para inspecionar os eventos gerados durante a sua sessão.',
    ],
    recommendedGuideIds: ['cf-switch-organization', 'cf-audit-and-retention'],
    aiReadinessNote:
      'Estrutura preparada para ligar um assistente de IA contextual capaz de resumir alertas operacionais (inativo nesta fase).',
  },
  organizations: {
    routeId: 'organizations',
    title: 'Ajuda Contextual · Organizações',
    summary:
      'Gere as entidades (centros de formação, clínicas, empresas) que operam sobre o mesmo Core modular.',
    purpose:
      'Preparar o modelo multi-organização e os perfis de implantação (Cloud, Offline LAN e Offline Individual) antes da ligação à base de dados PostgreSQL.',
    keyControls: [
      {
        label: 'Nova organização',
        explanation:
          'Abre um formulário validado com campos obrigatórios, geração automática de slug e confirmação antes de guardar em sessão.',
      },
      {
        label: 'Ativar contexto',
        explanation:
          'Define qual a organização selecionada no cabeçalho global da plataforma.',
      },
    ],
    quickTips: [
      'O identificador único (slug) é gerado automaticamente a partir do nome até ser editado manualmente.',
      'Use o botão circular à direita do topo para filtrar rapidamente por Cloud, Offline LAN ou Offline Individual.',
    ],
    recommendedGuideIds: ['cf-create-organization', 'cf-switch-organization'],
    aiReadinessNote:
      'Cada campo do formulário possui explicação contextual estruturada para futuro apoio assistido por IA.',
  },
  users: {
    routeId: 'users',
    title: 'Ajuda Contextual · Utilizadores',
    summary:
      'Diretório central de utilizadores, perfis de acesso previstos e associação organizacional.',
    purpose:
      'Estruturar identidades e papéis (Administrador Core, Gestor de Organização, Operador, Auditor) sem simular autenticação fictícia.',
    keyControls: [
      {
        label: 'Novo utilizador',
        explanation:
          'Valida nome, e-mail único, organização e perfil antes de adicionar o registo demonstrativo.',
      },
      {
        label: 'Interruptor de estado',
        explanation:
          'Alterna entre ativo e inativo mediante confirmação explícita, registando o evento na auditoria da sessão.',
      },
    ],
    quickTips: [
      'Ative «Apenas organização ativa» no topo para rever rapidamente a equipa da entidade selecionada.',
      'Qualquer mudança de estado no interruptor exige confirmação e gera registo automático na Auditoria.',
    ],
    recommendedGuideIds: ['cf-manage-users-roles', 'cf-audit-and-retention'],
    aiReadinessNote:
      'Preparado para sugerir perfis mínimos recomendados com base no departamento selecionado (IA inativa nesta fase).',
  },
  modules: {
    routeId: 'modules',
    title: 'Ajuda Contextual · Gestão de Módulos',
    summary:
      'Catálogo e controlo do ciclo de vida de módulos oficiais, externos, transversais e especializados.',
    purpose:
      'Demonstrar como o Core gere versões, licenças, dependências e isolamento de base de dados através de manifestos tipados.',
    keyControls: [
      {
        label: 'Separadores de Categoria',
        explanation:
          'Filtra os módulos por Oficiais, Externos, Transversais ou Especializados.',
      },
      {
        label: 'Interruptor Ativar / Desativar',
        explanation:
          'Valida se existem módulos ativos dependentes antes de desativar um módulo instalado.',
      },
      {
        label: 'Ver manifesto SDK',
        explanation:
          'Mostra permissões declaradas, operações de API autorizadas e compatibilidade sem executar código externo.',
      },
    ],
    quickTips: [
      'Módulos base com dependentes ativos não podem ser desativados diretamente até desligar os módulos que deles dependem.',
      'Ao desativar um módulo instalado, a respetiva entrada desaparece em tempo real da barra lateral.',
    ],
    recommendedGuideIds: ['cf-inspect-sdk-manifest', 'cf-module-dependencies'],
    aiReadinessNote:
      'No futuro, o assistente poderá diagnosticar conflitos de versão e dependências antes da instalação.',
  },
  integrations: {
    routeId: 'integrations',
    title: 'Ajuda Contextual · Integrações & APIs',
    summary:
      'Visão técnica da camada de comunicação autorizada entre módulos, sistemas externos e o Core.',
    purpose:
      'Garantir que nenhum módulo acede diretamente às tabelas do Core; toda a troca de dados passa pelo Core API Gateway e webhooks assinados.',
    keyControls: [
      {
        label: 'Filtro por protocolo',
        explanation:
          'Permite inspecionar os contratos planeados para REST, Webhooks, Event Bus e Sincronização LAN.',
      },
    ],
    quickTips: [
      'Apenas o Barramento de Eventos Interno opera em memória nesta etapa; os restantes contratos documentam a arquitetura de API.',
    ],
    recommendedGuideIds: ['cf-api-gateway-isolation', 'cf-inspect-sdk-manifest'],
    aiReadinessNote:
      'Preparado para gerar documentação assistida de esquemas OpenAPI em etapas futuras.',
  },
  audit: {
    routeId: 'audit',
    title: 'Ajuda Contextual · Registo de Auditoria',
    summary:
      'Trilha estruturada de acontecimentos administrativos e alterações efetuadas durante a sessão.',
    purpose:
      'Assegurar rastreabilidade desde a fundação: cada criação ou alteração de estado realizada nesta demonstração fica registada no topo da lista.',
    keyControls: [
      {
        label: 'Filtro de origem',
        explanation:
          'Distingue registos iniciais de demonstração de ações reais executadas por si durante esta sessão.',
      },
    ],
    quickTips: [
      'Use o botão «Filtrar sessão atual» para validar imediatamente os eventos gerados pelas suas ações.',
      'A retenção mínima de auditoria (30 a 3650 dias) é configurável através do atalho «Política de retenção».',
    ],
    recommendedGuideIds: ['cf-audit-and-retention', 'cf-switch-organization'],
    aiReadinessNote:
      'Estrutura pronta para deteção de anomalias em registos de acesso quando a persistência estiver ativa.',
  },
  settings: {
    routeId: 'settings',
    title: 'Ajuda Contextual · Configurações do Core',
    summary:
      'Parâmetros estruturais da instância Clique SG, idioma, retenção de auditoria e preparação arquitetural.',
    purpose:
      'Centralizar definições globais compatíveis com implementações Cloud, Offline LAN e Offline Individual.',
    keyControls: [
      {
        label: 'Perfil de implantação alvo',
        explanation:
          'Indica se a arquitetura está orientada para nuvem central, servidor local em rede interna ou estação isolada.',
      },
      {
        label: 'Isolamento estrito de API',
        explanation:
          'Mantém ativa a diretiva que proíbe acesso direto de módulos à base de dados do Core.',
      },
    ],
    quickTips: [
      'O fuso horário exige identificador IANA válido (por exemplo, `Europe/Lisbon`).',
      'Pode repor os valores originais de fundação a qualquer momento através do botão «Repor valores padrão».',
    ],
    recommendedGuideIds: ['cf-offline-deployment-profile', 'cf-api-gateway-isolation'],
    aiReadinessNote:
      'O parâmetro "Preparado para Assistente IA" reserva o gancho arquitetural sem ativar chamadas a modelos externos.',
  },
  'how-to': {
    routeId: 'how-to',
    title: 'Ajuda Contextual · Central Como Fazer',
    summary:
      'Base operacional de guias práticos passo a passo, listas de verificação e perguntas frequentes do Clique SG.',
    purpose:
      'Capacitar administradores, gestores e auditores a executar qualquer tarefa do Core de forma autónoma, com acompanhamento de progresso por guia.',
    keyControls: [
      {
        label: 'Separadores de Categoria & Pesquisa',
        explanation:
          'Permite localizar guias por área funcional ou pesquisar termos, campos e perguntas frequentes (sem sensibilidade a acentos).',
      },
      {
        label: 'Lista de Passos Interativa',
        explanation:
          'Permite assinalar cada passo concluído; o progresso e os guias favoritos ficam guardados localmente no navegador.',
      },
      {
        label: 'Atalho «Executar na página»',
        explanation:
          'Abre diretamente a área do Core correspondente ao guia para aplicar o procedimento de imediato.',
      },
    ],
    quickTips: [
      'Aceda ao botão «?» na barra superior a partir de qualquer página para ver os guias recomendados desse ecrã.',
      'Marque os guias mais usados como favoritos para os filtrar rapidamente no topo da Central.',
    ],
    recommendedGuideIds: ['cf-switch-organization', 'cf-create-organization'],
    aiReadinessNote:
      'Os guias estruturados (passos, dicas de campo e FAQs) formam a base de conhecimento indexável para um futuro copiloto IA.',
  },
  'module-contract': {
    routeId: 'module-contract',
    title: 'Ajuda Contextual · Contrato de Módulo Instalado',
    summary:
      'Área reservada na navegação para módulos instalados exporem os seus respetivos espaços de trabalho.',
    purpose:
      'Confirmar que a barra lateral suporta registo dinâmico de módulos ativos sem reconstruir o Core.',
    keyControls: [
      {
        label: 'Manifesto & Permissões',
        explanation:
          'Lista as operações autorizadas e confirma que a interface funcional do módulo será implementada numa etapa dedicada.',
      },
    ],
    quickTips: [
      'Verifique sempre os âmbitos (`scope`) listados para confirmar o princípio de menor privilégio.',
    ],
    recommendedGuideIds: ['cf-inspect-sdk-manifest', 'cf-module-dependencies'],
    aiReadinessNote:
      'Futuros módulos instalados herdarão automaticamente este painel de ajuda contextual.',
  },
};
