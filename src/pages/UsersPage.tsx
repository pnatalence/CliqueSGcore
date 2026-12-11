import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, ShieldAlert, Users } from 'lucide-react';
import type {
  ContextualHelpEntry,
  CoreUser,
  HowToGuide,
  Organization,
  UserRole,
} from '../../packages/types/index';
import {
  validateUserInput,
  type UserFormInput,
} from '../../packages/validation/index';
import {
  AlertBanner,
  Badge,
  Button,
  ConfirmDialog,
  Dialog,
  Input,
  MetadataLine,
  PageHeader,
  Select,
  Switch,
  Table,
  type TableColumn,
} from '@clique/design-system';

interface UsersPageProps {
  users: CoreUser[];
  organizations: Organization[];
  activeOrganizationId: string;
  help: ContextualHelpEntry;
  helpGuides?: HowToGuide[];
  completedGuideSteps?: Record<string, string[]>;
  onOpenHowToCenter?: (guideId?: string) => void;
  onAddUser: (user: CoreUser) => void;
  onUpdateUser: (user: CoreUser) => void;
  onToggleUserStatus: (userId: string) => void;
}

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'administrador_core', label: 'Administrador do Core' },
  { value: 'gestor_organizacao', label: 'Gestor de Organização' },
  { value: 'operador', label: 'Operador' },
  { value: 'auditor', label: 'Auditor' },
];

export const UsersPage: React.FC<UsersPageProps> = ({
  users,
  organizations,
  activeOrganizationId,
  help,
  helpGuides,
  completedGuideSteps,
  onOpenHowToCenter,
  onAddUser,
  onUpdateUser,
  onToggleUserStatus,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('todos');
  const [onlyActiveOrg, setOnlyActiveOrg] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<CoreUser | null>(null);
  const [form, setForm] = useState<UserFormInput>({
    fullName: '',
    email: '',
    role: 'operador',
    organizationId: activeOrganizationId,
    department: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof UserFormInput, string>>>({});
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [pendingToggleUser, setPendingToggleUser] = useState<CoreUser | null>(null);

  const orgNameMap = useMemo(
    () => new Map(organizations.map((o) => [o.id, o.name])),
    [organizations],
  );

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (onlyActiveOrg && u.organizationId !== activeOrganizationId) return false;
      if (roleFilter !== 'todos' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.department ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter, onlyActiveOrg, activeOrganizationId]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm({
      fullName: '',
      email: '',
      role: 'operador',
      organizationId: activeOrganizationId,
      department: '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (user: CoreUser) => {
    setEditingUser(user);
    setForm({
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
      department: user.department ?? '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleValidateAndConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateUserInput(form, users, editingUser?.id);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setConfirmSaveOpen(true);
  };

  const commitSave = () => {
    if (editingUser) {
      onUpdateUser({
        ...editingUser,
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        role: form.role,
        organizationId: form.organizationId,
        department: form.department.trim() || undefined,
      });
    } else {
      onAddUser({
        id: `usr-${Date.now()}`,
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        role: form.role,
        organizationId: form.organizationId,
        status: 'ativo',
        department: form.department.trim() || undefined,
        lastActivityLabel: 'Adicionado nesta sessão demonstrativa',
        isDemo: true,
      });
    }
    setModalOpen(false);
  };

  const columns: TableColumn<CoreUser>[] = [
    {
      key: 'user',
      header: 'Utilizador',
      render: (u) => (
        <div className="min-w-[210px]">
          <div className="font-medium text-[#1F1F1F]">{u.fullName}</div>
          <MetadataLine
            className="mt-0.5"
            items={[u.email, u.department ?? 'Sem departamento']}
          />
        </div>
      ),
    },
    {
      key: 'organization',
      header: 'Organização',
      render: (u) => (
        <span className="text-sm text-[#444746]">
          {orgNameMap.get(u.organizationId) ?? 'Desconhecida'}
        </span>
      ),
    },
    {
      key: 'role',
      header: 'Perfil previsto',
      render: (u) => (
        <span className="text-sm text-[#1F1F1F]">
          {ROLE_OPTIONS.find((r) => r.value === u.role)?.label ?? u.role}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Estado (demo)',
      render: (u) => (
        <Badge
          label={
            u.status === 'ativo' ? 'Ativo' : u.status === 'pendente' ? 'Pendente' : 'Inativo'
          }
          tone={
            u.status === 'ativo' ? 'success' : u.status === 'pendente' ? 'warning' : 'neutral'
          }
        />
      ),
    },
    {
      key: 'toggle',
      header: 'Ativação',
      render: (u) => (
        <Switch
          label={`Estado de ${u.fullName}`}
          checked={u.status === 'ativo'}
          onChange={() => setPendingToggleUser(u)}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Ações',
      align: 'right',
      render: (u) => (
        <Button
          variant="outlined"
          size="sm"
          leadingIcon={<Edit3 className="w-3.5 h-3.5" />}
          onClick={() => openEditModal(u)}
        >
          Editar
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        moduleKey="users"
        title="Utilizadores e Permissões"
        description="Diretório central de contas e perfis previstos no Core Clique SG."
        metadata={[
          `${users.length} utilizadores (demo)`,
          onlyActiveOrg ? 'Filtrado pela organização ativa' : 'Todas as organizações',
        ]}
        help={help}
        helpGuides={helpGuides}
        completedGuideSteps={completedGuideSteps}
        onOpenHowToCenter={onOpenHowToCenter}
        actions={[
          {
            id: 'new-user',
            label: 'Novo utilizador',
            icon: <Plus className="w-4 h-4" />,
            onClick: openCreateModal,
          },
          {
            id: 'toggle-active-org',
            label: onlyActiveOrg ? 'Ver todas as organizações' : 'Apenas organização ativa',
            icon: <Users className="w-4 h-4" />,
            onClick: () => setOnlyActiveOrg((prev) => !prev),
          },
        ]}
        optionsMenuItems={[
          {
            id: 'role-all',
            label: 'Todos os perfis',
            active: roleFilter === 'todos',
            onSelect: () => setRoleFilter('todos'),
          },
          ...ROLE_OPTIONS.map((r) => ({
            id: `role-${r.value}`,
            label: r.label,
            active: roleFilter === r.value,
            onSelect: () => setRoleFilter(r.value),
          })),
        ]}
      />

      <AlertBanner
        tone="warning"
        title="Autenticação e palavras-passe não implementadas nesta etapa"
        description="Este diretório demonstra o modelo de dados e validações de utilizadores. Não existem palavras-passe, tokens JWT ou controlo de acesso real ativo no servidor nesta fase de fundação."
      />

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 max-w-md">
          <Input
            label="Pesquisar utilizadores"
            placeholder="Nome, e-mail ou departamento..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leadingIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="w-full sm:w-64">
          <Select
            label="Filtrar por perfil"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={[{ value: 'todos', label: 'Todos os perfis' }, ...ROLE_OPTIONS]}
          />
        </div>
      </div>

      <Table
        caption="Diretório de utilizadores do Clique SG"
        columns={columns}
        data={filteredUsers}
        rowKey={(u) => u.id}
        emptyTitle="Nenhum utilizador encontrado"
        emptyDescription="Ajuste os critérios de filtro ou registe um novo utilizador demonstrativo."
        emptyAction={
          <Button variant="filled" onClick={openCreateModal}>
            Novo utilizador
          </Button>
        }
      />

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? 'Editar utilizador (demo)' : 'Adicionar utilizador (demo)'}
        subtitle="Os dados são validados antes de atualizar o diretório em sessão."
        size="md"
        footer={
          <>
            <Button variant="text" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="filled" type="submit" form="user-form">
              {editingUser ? 'Guardar alterações' : 'Adicionar utilizador'}
            </Button>
          </>
        }
      >
        <form
          id="user-form"
          noValidate
          onSubmit={handleValidateAndConfirm}
          className="space-y-4"
        >
          <Input
            label="Nome completo"
            required
            placeholder="Ex.: Mariana Ferreira"
            value={form.fullName}
            error={errors.fullName}
            fieldExplanation="Nome apresentado nos registos de auditoria e cabeçalho do utilizador."
            onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
          />

          <Input
            label="E-mail institucional"
            type="email"
            required
            placeholder="mariana.ferreira@entidade.pt"
            value={form.email}
            error={errors.email}
            fieldExplanation="Identificador único da conta dentro da plataforma Clique SG."
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Organização associada"
              required
              value={form.organizationId}
              error={errors.organizationId}
              fieldExplanation="Entidade principal onde este utilizador irá operar."
              options={organizations.map((o) => ({ value: o.id, label: o.name }))}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, organizationId: e.target.value }))
              }
            />

            <Select
              label="Perfil de acesso previsto"
              required
              value={form.role}
              error={errors.role}
              fieldExplanation="Define o conjunto base de permissões que o Core atribuirá quando o RBAC estiver ligado."
              options={ROLE_OPTIONS}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, role: e.target.value as UserRole }))
              }
            />
          </div>

          <Input
            label="Departamento / Equipa"
            placeholder="Ex.: Coordenação Pedagógica"
            value={form.department}
            fieldExplanation="Campo opcional para organização interna em equipas ou unidades."
            onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
          />

          <div className="rounded-xl bg-[#F3F6FC] border border-[#DDE3EA] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#444746]">
            <ShieldAlert className="w-4 h-4 text-[#0B57D0] mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Nenhuma palavra-passe é solicitada nesta etapa porque o serviço de autenticação real ainda não está ativo.
            </span>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={confirmSaveOpen}
        onClose={() => setConfirmSaveOpen(false)}
        onConfirm={commitSave}
        title={editingUser ? 'Confirmar atualização de utilizador?' : 'Confirmar criação de utilizador?'}
        description={`O registo de «${form.fullName.trim()}» (${form.email.trim()}) será ${
          editingUser ? 'atualizado' : 'adicionado'
        } na sessão demonstrativa.`}
        confirmLabel="Confirmar"
      />

      <ConfirmDialog
        open={Boolean(pendingToggleUser)}
        onClose={() => setPendingToggleUser(null)}
        onConfirm={() => {
          if (pendingToggleUser) onToggleUserStatus(pendingToggleUser.id);
        }}
        title={
          pendingToggleUser?.status === 'ativo'
            ? 'Desativar utilizador (demo)?'
            : 'Ativar utilizador (demo)?'
        }
        description={
          pendingToggleUser
            ? `Pretende alterar o estado de «${pendingToggleUser.fullName}» para ${
                pendingToggleUser.status === 'ativo' ? 'inativo' : 'ativo'
              }?`
            : ''
        }
        tone={pendingToggleUser?.status === 'ativo' ? 'danger' : 'primary'}
        confirmLabel={pendingToggleUser?.status === 'ativo' ? 'Desativar' : 'Ativar'}
      />
    </div>
  );
};
