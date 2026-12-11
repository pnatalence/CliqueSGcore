import type { HowToGuide } from '../../packages/types/index';

export const HOW_TO_GUIDES: HowToGuide[] = [
  {
    id: 'cf-switch-organization',
    title: 'Alternar organização ativa e validar contexto multi-entidade',
    summary:
      'Aprenda a trocar o contexto organizacional no cabeçalho global e verificar como indicadores, utilizadores e auditoria respondem.',
    category: 'primeiros_passos',
    relatedRoute: 'overview',
    difficulty: 'basico',
    estimatedMinutes: 2,
    audienceRoles: ['administrador_core', 'gestor_organizacao', 'operador'],
    prerequisites: [
      'Existirem pelo menos duas organizações registadas na sessão.',
    ],
    steps: [
      {
        id: 'step-open-org-switcher',
        title: 'Abrir o seletor no cabeçalho superior',
        instruction:
          'Clique no botão pastel com o nome da organização ativa no canto superior esquerdo da barra global.',
        verificationTip:
          'Deve surgir uma lista pendente com todas as organizações disponíveis e o respetivo identificador técnico (slug).',
      },
      {
        id: 'step-select-target-org',
        title: 'Selecionar a organização pretendida',
        instruction:
          'Escolha outra entidade (por exemplo, «Clínica Atlântico Norte») para mudar imediatamente o contexto ativo.',
        verificationTip:
          'O cartão «Organização ativa» na Visão geral atualiza de imediato e uma notificação discreta confirma a troca.',
      },
      {
        id: 'step-verify-audit-trail',
        title: 'Confirmar registo na Auditoria',
        instruction:
          'Navegue até à secção Auditoria na barra lateral para confirmar que a mudança de contexto ficou registada no topo da tabela.',
      },
    ],
    expectedOutcome:
      'O ambiente passa a refletir os dados e contagens da organização selecionada sem misturar registos de outras entidades.',
    faqs: [
      {
        question: 'A troca de organização altera dados permanentes no servidor?',
        answer:
          'Nesta fase de fundação, as alterações decorrem em memória na sessão atual. Em produção, cada pedido será isolado por organização no Core API Gateway.',
      },
      {
        question: 'Posso também ativar uma organização dentro da página Organizações?',
        answer:
          'Sim. Na tabela de Organizações, qualquer entidade inativa no contexto apresenta o botão «Ativar contexto».',
      },
    ],
    updatedAt: '2026-12-10',
  },
  {
    id: 'cf-create-organization',
    title: 'Registar nova organização com slug único e perfil de implantação',
    summary:
      'Passo a passo para criar uma nova entidade no Core, validar identificador fiscal e escolher entre Cloud, Offline LAN ou Offline Individual.',
    category: 'organizacoes',
    relatedRoute: 'organizations',
    difficulty: 'basico',
    estimatedMinutes: 4,
    audienceRoles: ['administrador_core'],
    prerequisites: [
      'NIF / identificador fiscal válido da entidade.',
      'E-mail institucional para contactos administrativos.',
    ],
    steps: [
      {
        id: 'step-click-new-org',
        title: 'Iniciar criação no topo da página Organizações',
        instruction:
          'Aceda a Organizações na barra lateral e clique no botão pill «Nova organização» no topo esquerdo.',
      },
      {
        id: 'step-fill-identity',
        title: 'Preencher nome, slug e identificação fiscal',
        instruction:
          'Introduza o nome oficial da organização. O campo «Identificador único (slug)» é preenchido automaticamente, mas pode ajustá-lo se necessário.',
        fieldHint:
          'Utilize o botão «Ajuda» junto a cada campo do formulário para consultar as regras de formato e finalidade.',
      },
      {
        id: 'step-choose-deployment',
        title: 'Definir setor e perfil de implantação',
        instruction:
          'Selecione o setor de atividade e o perfil pretendido (Cloud Central, Offline LAN ou Offline Individual).',
        verificationTip:
          'Confirme que todos os campos obrigatórios assinalados com asterisco (*) estão preenchidos antes de avançar.',
      },
      {
        id: 'step-confirm-org',
        title: 'Validar e confirmar o registo',
        instruction:
          'Clique em «Registar organização» e confirme no diálogo de segurança para adicionar a entidade ao diretório.',
      },
    ],
    expectedOutcome:
      'A nova organização surge na tabela principal, incrementa o contador na barra lateral e fica disponível no seletor global.',
    faqs: [
      {
        question: 'Porque aparece uma janela de confirmação antes de guardar?',
        answer:
          'Todos os formulários críticos do Clique SG exigem confirmação explícita antes de alterar o estado, garantindo rastreabilidade e evitando gravações acidentais.',
      },
      {
        question: 'O que acontece se inserir um slug já existente?',
        answer:
          'O validador puro bloqueia a submissão e apresenta uma mensagem de erro acessível abaixo do campo slug.',
      },
    ],
    updatedAt: '2026-12-10',
  },
  {
    id: 'cf-manage-users-roles',
    title: 'Adicionar utilizadores, atribuir perfis e controlar ativação',
    summary:
      'Como criar contas no diretório central, associá-las à organização correta e ativar ou desativar acessos com confirmação.',
    category: 'utilizadores',
    relatedRoute: 'users',
    difficulty: 'basico',
    estimatedMinutes: 4,
    audienceRoles: ['administrador_core', 'gestor_organizacao'],
    prerequisites: [
      'A organização de destino já deve estar registada no Core.',
    ],
    steps: [
      {
        id: 'step-open-users',
        title: 'Aceder ao diretório de Utilizadores',
        instruction:
          'Abra «Utilizadores» no menu lateral e utilize os filtros superiores se quiser limitar a vista à organização ativa.',
      },
      {
        id: 'step-add-user-form',
        title: 'Preencher dados do novo utilizador',
        instruction:
          'Clique em «Novo utilizador», preencha nome completo, e-mail institucional único, organização associada e perfil previsto (ex.: Operador ou Auditor).',
        fieldHint:
          'Não é pedida palavra-passe nesta fase porque a autenticação real será ligada na etapa de identidade.',
      },
      {
        id: 'step-toggle-status',
        title: 'Ativar ou desativar um utilizador existente',
        instruction:
          'Na coluna «Ativação» da tabela, utilize o interruptor (Switch) da linha respetiva e confirme a alteração no diálogo apresentado.',
        verificationTip:
          'O estado passa imediatamente para «Ativo» ou «Inativo» e gera um evento de auditoria.',
      },
    ],
    expectedOutcome:
      'O utilizador fica associado à organização e perfil corretos, mantendo o histórico de ativação auditado.',
    faqs: [
      {
        question: 'Posso registar dois utilizadores com o mesmo e-mail?',
        answer:
          'Não. O validador verifica unicidade de e-mail em todo o diretório para evitar conflitos de identidade.',
      },
    ],
    updatedAt: '2026-12-10',
  },
  {
    id: 'cf-inspect-sdk-manifest',
    title: 'Inspecionar manifesto SDK, permissões e contrato de módulo',
    summary:
      'Saiba como avaliar permissões declaradas, operações de API autorizadas e compatibilidade antes de ativar qualquer módulo.',
    category: 'modulos_sdk',
    relatedRoute: 'modules',
    difficulty: 'intermedio',
    estimatedMinutes: 5,
    audienceRoles: ['administrador_core', 'auditor'],
    prerequisites: [
      'Conhecimentos básicos sobre os perfis de implantação da organização.',
    ],
    steps: [
      {
        id: 'step-filter-modules',
        title: 'Localizar o módulo no catálogo',
        instruction:
          'Em «Módulos», utilize os separadores de categoria (Oficiais, Externos, Transversais, Especializados) ou a pesquisa por nome/fornecedor.',
      },
      {
        id: 'step-open-manifest',
        title: 'Abrir o inspetor de Manifesto SDK',
        instruction:
          'Clique em «Ver manifesto SDK» no cartão do módulo para analisar a política de acesso à base de dados (`api_gateway_only`), os âmbitos de permissão e as rotas REST autorizadas.',
        verificationTip:
          'Confirme sempre que nenhum módulo declara acesso direto à base de dados do Core.',
      },
      {
        id: 'step-open-contract-view',
        title: 'Abrir a vista de contrato na navegação',
        instruction:
          'Para módulos instalados e ativos, clique em «Abrir vista de contrato» no diálogo ou selecione o módulo diretamente na secção «Módulos instalados» da barra lateral.',
      },
    ],
    expectedOutcome:
      'Consegue auditar com transparência exatamente o que cada módulo pode ler ou escrever no Core.',
    faqs: [
      {
        question: 'Porque existem módulos marcados como «Incompatível»?',
        answer:
          'O verificador `evaluateModuleCompatibility` compara `minCoreVersion` e os modos de implantação suportados com a versão atual do Core (`0.1.0`).',
      },
    ],
    updatedAt: '2026-12-10',
  },
  {
    id: 'cf-module-dependencies',
    title: 'Gerir ativação de módulos e resolver bloqueios de dependência',
    summary:
      'Entenda porque o Core impede desativar módulos base quando existem extensões dependentes ativas e como proceder por ordem.',
    category: 'modulos_sdk',
    relatedRoute: 'modules',
    difficulty: 'intermedio',
    estimatedMinutes: 3,
    audienceRoles: ['administrador_core'],
    prerequisites: [
      'Ter módulos instalados com relações de dependência (ex.: Arquivo Documental depende do Portal de Identidade).',
    ],
    steps: [
      {
        id: 'step-attempt-disable',
        title: 'Identificar dependências ativas',
        instruction:
          'Ao tentar desativar um módulo base exigido por outros (como «Portal de Identidade & Sessões»), o Core apresenta um alerta a listar os módulos dependentes ativos.',
      },
      {
        id: 'step-disable-dependents',
        title: 'Desativar primeiro os módulos dependentes',
        instruction:
          'Localize os módulos listados no aviso (ex.: «Arquivo Documental Transversal»), desligue os respetivos interruptores e confirme.',
        verificationTip:
          'Repare que os módulos desativados desaparecem automaticamente da secção «Módulos instalados» na barra lateral.',
      },
      {
        id: 'step-disable-base',
        title: 'Desativar o módulo base com segurança',
        instruction:
          'Depois de desligar os dependentes, volte a alternar o módulo base. A operação será aceite e registada na Auditoria.',
      },
    ],
    expectedOutcome:
      'As transições de estado dos módulos preservam a integridade referencial da plataforma.',
    faqs: [
      {
        question: 'Posso reativar um módulo desativado na mesma sessão?',
        answer:
          'Sim. Basta voltar a ligar o interruptor do módulo na lista e confirmar no diálogo.',
      },
    ],
    updatedAt: '2026-12-10',
  },
  {
    id: 'cf-api-gateway-isolation',
    title: 'Compreender isolamento de base de dados e canais de integração',
    summary:
      'Como o Core API Gateway, webhooks assinados e barramento interno protegem os dados centrais perante módulos externos.',
    category: 'integracoes_seguranca',
    relatedRoute: 'integrations',
    difficulty: 'tecnico',
    estimatedMinutes: 5,
    audienceRoles: ['administrador_core', 'auditor'],
    prerequisites: [],
    steps: [
      {
        id: 'step-open-integrations',
        title: 'Consultar a tabela de canais e contratos',
        instruction:
          'Aceda a «Integrações» no menu principal para visualizar todos os canais previstos (REST/OpenAPI, Webhook Assinado, Event Bus Interno e Sincronização LAN).',
      },
      {
        id: 'step-filter-protocol',
        title: 'Filtrar por protocolo no botão de opções',
        instruction:
          'Utilize o botão circular de filtros à direita do topo da página para isolar um protocolo específico e rever a rota prevista.',
      },
      {
        id: 'step-verify-strict-isolation',
        title: 'Confirmar política estrita nas Configurações',
        instruction:
          'Visite «Configurações» e verifique se a opção «Isolamento estrito de base de dados para módulos» está ativa.',
      },
    ],
    expectedOutcome:
      'Visão clara da fronteira de segurança entre o núcleo do Clique SG e quaisquer módulos ou parceiros.',
    faqs: [
      {
        question: 'Os endpoints `/api/v1/gateway/*` já estão ligados a PostgreSQL?',
        answer:
          'Nesta fase demonstrativa, os contratos estão documentados e apenas o barramento interno de sessão está operacional em memória.',
      },
    ],
    updatedAt: '2026-12-10',
  },
  {
    id: 'cf-audit-and-retention',
    title: 'Rastrear ações na Auditoria e definir política de retenção',
    summary:
      'Como distinguir eventos demonstrativos iniciais de ações reais executadas na sessão e ajustar dias de retenção.',
    category: 'integracoes_seguranca',
    relatedRoute: 'audit',
    difficulty: 'basico',
    estimatedMinutes: 3,
    audienceRoles: ['administrador_core', 'auditor', 'gestor_organizacao'],
    prerequisites: [],
    steps: [
      {
        id: 'step-filter-session-events',
        title: 'Filtrar eventos da sessão atual',
        instruction:
          'Na página «Auditoria», clique no botão pill «Filtrar sessão atual» no topo para isolar apenas ações executadas por si durante esta visita.',
        verificationTip:
          'Os eventos criados na sessão surgem sempre no topo da tabela com a etiqueta «Sessão atual».',
      },
      {
        id: 'step-open-retention-settings',
        title: 'Ajustar retenção de logs nas Configurações',
        instruction:
          'Clique em «Política de retenção» no topo da Auditoria para saltar para Configurações e ajustar «Retenção de auditoria (dias)» entre 30 e 3650 dias.',
      },
    ],
    expectedOutcome:
      'Consegue auditar rapidamente qualquer alteração feita à plataforma e manter os prazos de conservação corretos.',
    faqs: [
      {
        question: 'Que ações geram automaticamente registos na auditoria?',
        answer:
          'Troca de organização ativa, criação ou edição de organizações/utilizadores, ativação/desativação de utilizadores ou módulos e gravação de configurações.',
      },
    ],
    updatedAt: '2026-12-10',
  },
  {
    id: 'cf-offline-deployment-profile',
    title: 'Preparar o Core para operação Offline LAN ou Offline Individual',
    summary:
      'Configure o perfil de implantação alvo, fuso horário e parâmetros de sessão para ambientes sem ligação permanente à nuvem.',
    category: 'operacao_offline',
    relatedRoute: 'settings',
    difficulty: 'intermedio',
    estimatedMinutes: 4,
    audienceRoles: ['administrador_core'],
    prerequisites: [
      'Saber se a instalação funcionará em servidor local de rede (LAN) ou posto único.',
    ],
    steps: [
      {
        id: 'step-open-settings',
        title: 'Abrir Configurações do Core',
        instruction:
          'Aceda a «Configurações» na barra lateral para rever os parâmetros globais da instância.',
      },
      {
        id: 'step-set-deployment-mode',
        title: 'Selecionar perfil Offline LAN ou Individual',
        instruction:
          'No campo «Perfil de implantação alvo» (ou no menu circular do topo), escolha «Offline LAN (Servidor local)» ou «Offline Individual (Posto único)».',
        fieldHint:
          'O perfil escolhido orienta a compatibilidade dos módulos e evita dependências obrigatórias de serviços na nuvem.',
      },
      {
        id: 'step-save-settings',
        title: 'Validar fuso horário e guardar',
        instruction:
          'Confirme o fuso horário IANA (ex.: `Europe/Lisbon`), clique em «Guardar configurações» no topo esquerdo e confirme a gravação.',
      },
    ],
    expectedOutcome:
      'A instância fica configurada para o modelo operacional pretendido, mantendo a coerência nos metadados da Visão geral.',
    faqs: [
      {
        question: 'Posso repor os valores padrão se testar alterações?',
        answer:
          'Sim. Utilize o botão «Repor valores padrão» no topo da página Configurações e confirme o diálogo.',
      },
    ],
    updatedAt: '2026-12-10',
  },
];
