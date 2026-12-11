import React, { useMemo, useState } from 'react';
import { Building2, CheckCircle2, Edit3, Plus, Search } from 'lucide-react';
import type {
  ContextualHelpEntry,
  DeploymentProfile,
  HowToGuide,
  Organization,
  OrganizationSector,
} from '../../packages/types/index';
import {
  normalizeSlug,
  validateOrganizationInput,
  type OrganizationFormInput,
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
  Table,
  type TableColumn,
} from '@clique/design-system';

interface OrganizationsPageProps {
  organizations: Organization[];
  activeOrganizationId: string;
  help: ContextualHelpEntry;
  helpGuides?: HowToGuide[];
  completedGuideSteps?: Record<string, string[]>;
  onOpenHowToCenter?: (guideId?: string) => void;
  onSelectActiveOrganization: (id: string) => void;
  onAddOrganization: (org: Organization) => void;
  onUpdateOrganization: (org: Organization) => void;
}

const SECTOR_OPTIONS: { value: OrganizationSector; label: string }[] = [
  { value: 'formacao', label: 'Centro de Formação' },
  { value: 'saude', label: 'Hospital / Clínica' },
  { value: 'empresa', label: 'Empresa / Serviços' },
  { value: 'educacao', label: 'Educação' },
  { value: 'outro', label: 'Outro setor' },
];

const PROFILE_OPTIONS: { value: DeploymentProfile; label: string }[] = [
  { value: 'cloud', label: 'Cloud Central' },
  { value: 'offline_lan', label: 'Offline LAN (Rede Local)' },
  { value: 'offline_individual', label: 'Offline Individual' },
];

const EMPTY_FORM: OrganizationFormInput = {
  name: '',
  slug: '',
  taxId: '',
  sector: 'formacao',
  deploymentProfile: 'cloud',
  contactEmail: '',
  country: 'Portugal',
};

export const OrganizationsPage: React.FC<OrganizationsPageProps> = ({
  organizations,
  activeOrganizationId,
  help,
  helpGuides,
  completedGuideSteps,
  onOpenHowToCenter,
  onSelectActiveOrganization,
  onAddOrganization,
  onUpdateOrganization,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [profileFilter, setProfileFilter] = useState<string>('todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [form, setForm] = useState<OrganizationFormInput>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof OrganizationFormInput, string>>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  const filteredOrgs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return organizations.filter((org) => {
      if (profileFilter !== 'todos' && org.deploymentProfile !== profileFilter) {
        return false;
      }
      if (!q) return true;
      return (
        org.name.toLowerCase().includes(q) ||
        org.slug.toLowerCase().includes(q) ||
        org.taxId.toLowerCase().includes(q)
      );
    });
  }, [organizations, searchQuery, profileFilter]);

  const openCreateModal = () => {
    setEditingOrg(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (org: Organization) => {
    setEditingOrg(org);
    setForm({
      name: org.name,
      slug: org.slug,
      taxId: org.taxId,
      sector: org.sector,
      deploymentProfile: org.deploymentProfile,
      contactEmail: org.contactEmail,
      country: org.country,
    });
    setSlugTouched(true);
    setErrors({});
    setModalOpen(true);
  };

  const handleValidateAndConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateOrganizationInput(form, organizations, editingOrg?.id);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setConfirmOpen(true);
  };

  const commitSave = () => {
    const cleanSlug = normalizeSlug(form.slug);
    if (editingOrg) {
      onUpdateOrganization({
        ...editingOrg,
        name: form.name.trim(),
        slug: cleanSlug,
        taxId: form.taxId.trim().toUpperCase(),
        sector: form.sector,
        deploymentProfile: form.deploymentProfile,
        contactEmail: form.contactEmail.trim(),
        country: form.country.trim(),
      });
    } else {
      onAddOrganization({
        id: `org-${Date.now()}`,
        name: form.name.trim(),
        slug: cleanSlug,
        taxId: form.taxId.trim().toUpperCase(),
        sector: form.sector,
        deploymentProfile: form.deploymentProfile,
        contactEmail: form.contactEmail.trim(),
        country: form.country.trim(),
        status: 'ativa',
        createdAt: new Date().toISOString().slice(0, 10),
        isDemo: true,
      });
    }
    setModalOpen(false);
  };

  const columns: TableColumn<Organization>[] = [
    {
      key: 'name',
      header: 'Organização',
      render: (org) => (
        <div className="min-w-[200px]">
          <div className="font-medium text-[#1F1F1F] flex items-center gap-2">
            <span>{org.name}</span>
            {org.id === activeOrganizationId && (
              <Badge label="Contexto ativo" tone="info" />
            )}
          </div>
          <MetadataLine
            className="mt-0.5"
            items={[org.slug, org.taxId, org.contactEmail]}
          />
        </div>
      ),
    },
    {
      key: 'sector',
      header: 'Setor',
      render: (org) => (
        <span className="text-sm text-[#444746]">
          {SECTOR_OPTIONS.find((s) => s.value === org.sector)?.label ?? org.sector}
        </span>
      ),
    },
    {
      key: 'deploymentProfile',
      header: 'Perfil de implantação',
      render: (org) => (
        <span className="text-sm text-[#444746]">
          {PROFILE_OPTIONS.find((p) => p.value === org.deploymentProfile)?.label ??
            org.deploymentProfile}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Estado (demo)',
      render: (org) => (
        <Badge
          label={
            org.status === 'ativa'
              ? 'Ativa'
              : org.status === 'em_preparacao'
                ? 'Em preparação'
                : 'Suspensa'
          }
          tone={
            org.status === 'ativa'
              ? 'success'
              : org.status === 'em_preparacao'
                ? 'warning'
                : 'error'
          }
        />
      ),
    },
    {
      key: 'actions',
      header: 'Ações',
      align: 'right',
      render: (org) => (
        <div className="inline-flex items-center justify-end gap-2">
          {org.id !== activeOrganizationId && (
            <Button
              variant="tonal"
              size="sm"
              leadingIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
              onClick={() => onSelectActiveOrganization(org.id)}
            >
              Ativar contexto
            </Button>
          )}
          <Button
            variant="outlined"
            size="sm"
            leadingIcon={<Edit3 className="w-3.5 h-3.5" />}
            onClick={() => openEditModal(org)}
          >
            Editar
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        moduleKey="organizations"
        title="Organizações"
        description="Estrutura multi-organização do Core Clique SG. Os registos criados ou editados nesta etapa são mantidos apenas em sessão demonstrativa."
        metadata={[
          `${organizations.length} organizações (demo)`,
          'Isolamento lógico preparado',
        ]}
        help={help}
        helpGuides={helpGuides}
        completedGuideSteps={completedGuideSteps}
        onOpenHowToCenter={onOpenHowToCenter}
        actions={[
          {
            id: 'new-org',
            label: 'Nova organização',
            icon: <Plus className="w-4 h-4" />,
            onClick: openCreateModal,
          },
          {
            id: 'filter-cloud',
            label: profileFilter === 'cloud' ? 'Mostrar todas' : 'Filtrar Cloud',
            icon: <Building2 className="w-4 h-4" />,
            onClick: () =>
              setProfileFilter((prev) => (prev === 'cloud' ? 'todos' : 'cloud')),
          },
        ]}
        optionsMenuItems={[
          {
            id: 'opt-all',
            label: 'Todos os perfis',
            active: profileFilter === 'todos',
            onSelect: () => setProfileFilter('todos'),
          },
          {
            id: 'opt-cloud',
            label: 'Apenas Cloud Central',
            active: profileFilter === 'cloud',
            onSelect: () => setProfileFilter('cloud'),
          },
          {
            id: 'opt-lan',
            label: 'Apenas Offline LAN',
            active: profileFilter === 'offline_lan',
            onSelect: () => setProfileFilter('offline_lan'),
          },
          {
            id: 'opt-ind',
            label: 'Apenas Offline Individual',
            active: profileFilter === 'offline_individual',
            onSelect: () => setProfileFilter('offline_individual'),
          },
        ]}
      />

      <AlertBanner
        tone="neutral"
        title="Persistência em sessão demonstrativa"
        description="As alterações efetuadas aqui validam os contratos do Core e atualizam o estado em memória. A gravação definitiva em PostgreSQL será ligada na etapa de infraestrutura de dados."
      />

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 max-w-md">
          <Input
            label="Pesquisar organizações"
            placeholder="Nome, slug ou NIF..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leadingIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="w-full sm:w-64">
          <Select
            label="Perfil de implantação"
            value={profileFilter}
            onChange={(e) => setProfileFilter(e.target.value)}
            options={[{ value: 'todos', label: 'Todos os perfis' }, ...PROFILE_OPTIONS]}
          />
        </div>
      </div>

      <Table
        caption="Lista de organizações do Clique SG"
        columns={columns}
        data={filteredOrgs}
        rowKey={(org) => org.id}
        emptyTitle="Nenhuma organização encontrada"
        emptyDescription="Ajuste os filtros de pesquisa ou registe uma nova organização de demonstração."
        emptyAction={
          <Button variant="filled" onClick={openCreateModal}>
            Nova organização
          </Button>
        }
      />

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingOrg ? 'Editar organização (demo)' : 'Registar nova organização (demo)'}
        subtitle="Preencha os campos obrigatórios. Utilize o botão «Ajuda» de cada campo para consultar a respetiva finalidade."
        size="lg"
        footer={
          <>
            <Button variant="text" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="filled" type="submit" form="organization-form">
              {editingOrg ? 'Guardar alterações' : 'Registar organização'}
            </Button>
          </>
        }
      >
        <form
          id="organization-form"
          noValidate
          onSubmit={handleValidateAndConfirm}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <Input
            label="Nome da organização"
            required
            placeholder="Ex.: Instituto Atlântico de Formação"
            value={form.name}
            error={errors.name}
            fieldExplanation="Designação oficial da entidade que irá operar sobre a plataforma Clique SG."
            onChange={(e) => {
              const nextName = e.target.value;
              setForm((prev) => ({
                ...prev,
                name: nextName,
                slug: slugTouched ? prev.slug : normalizeSlug(nextName),
              }));
            }}
          />

          <Input
            label="Identificador único (slug)"
            required
            placeholder="ex.: instituto-atlantico"
            value={form.slug}
            error={errors.slug}
            helperText="Apenas minúsculas, números e hífenes."
            fieldExplanation="Identificador técnico imutável usado no isolamento multi-organização e rotas de API."
            onChange={(e) => {
              setSlugTouched(true);
              setForm((prev) => ({ ...prev, slug: e.target.value }));
            }}
          />

          <Input
            label="NIF / Identificador fiscal"
            required
            placeholder="Ex.: PT509123456"
            value={form.taxId}
            error={errors.taxId}
            fieldExplanation="Número de identificação fiscal usado para futura faturação e validação legal."
            onChange={(e) => setForm((prev) => ({ ...prev, taxId: e.target.value }))}
          />

          <Input
            label="E-mail institucional"
            type="email"
            required
            placeholder="operacoes@entidade.pt"
            value={form.contactEmail}
            error={errors.contactEmail}
            fieldExplanation="Contacto técnico principal para notificações administrativas do Core."
            onChange={(e) => setForm((prev) => ({ ...prev, contactEmail: e.target.value }))}
          />

          <Select
            label="Setor de atividade"
            required
            value={form.sector}
            options={SECTOR_OPTIONS}
            fieldExplanation="Orienta o catálogo recomendado na futura Clique Store sem bloquear a flexibilidade do Core."
            onChange={(e) =>
              setForm((prev) => ({ ...prev, sector: e.target.value as OrganizationSector }))
            }
          />

          <Select
            label="Perfil de implantação"
            required
            value={form.deploymentProfile}
            options={PROFILE_OPTIONS}
            fieldExplanation="Define se a organização opera em Cloud central, servidor Offline LAN ou estação individual."
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                deploymentProfile: e.target.value as DeploymentProfile,
              }))
            }
          />

          <Input
            label="País"
            required
            value={form.country}
            error={errors.country}
            fieldExplanation="País de enquadramento fiscal e fuso horário padrão da organização."
            onChange={(e) => setForm((prev) => ({ ...prev, country: e.target.value }))}
            className="sm:col-span-2"
          />
        </form>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={commitSave}
        title={editingOrg ? 'Confirmar atualização da organização?' : 'Confirmar registo da organização?'}
        description={`A organização «${form.name.trim()}» (${normalizeSlug(form.slug)}) será ${
          editingOrg ? 'atualizada' : 'adicionada'
        } ao diretório demonstrativo da sessão atual e registada na auditoria.`}
        confirmLabel={editingOrg ? 'Confirmar atualização' : 'Confirmar registo'}
      />
    </div>
  );
};
