import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Compass,
  RotateCcw,
  Search,
} from 'lucide-react';
import type {
  ContextualHelpEntry,
  CoreRouteId,
  HowToCategory,
  HowToDifficulty,
  HowToGuide,
  UserRole,
} from '../../packages/types/index';
import {
  calculateGuideProgress,
  filterHowToGuides,
  getCategoryCounts,
  getTotalHowToProgress,
} from '../../core/index';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  EmptyState,
  Input,
  MetadataLine,
  PageHeader,
  Select,
  Tabs,
} from '@clique/design-system';

interface HowToCenterPageProps {
  guides: HowToGuide[];
  help: ContextualHelpEntry;
  helpGuides: HowToGuide[];
  completedGuideSteps: Record<string, string[]>;
  bookmarkedGuideIds: string[];
  initialGuideId?: string | null;
  contextRoute?: CoreRouteId | null;
  onToggleStep: (guideId: string, stepId: string) => void;
  onResetProgress: (guideId?: string) => void;
  onToggleBookmark: (guideId: string) => void;
  onNavigate: (route: CoreRouteId) => void;
}

const CATEGORY_LABELS: Record<HowToCategory | 'todos', string> = {
  todos: 'Todos',
  primeiros_passos: 'Primeiros passos',
  organizacoes: 'Organizações',
  utilizadores: 'Utilizadores',
  modulos_sdk: 'Módulos & SDK',
  integracoes_seguranca: 'Integrações & Segurança',
  operacao_offline: 'Operação Offline',
};

const DIFFICULTY_LABELS: Record<HowToDifficulty, string> = {
  basico: 'Básico',
  intermedio: 'Intermédio',
  tecnico: 'Técnico',
};

const ROUTE_LABELS: Record<CoreRouteId, string> = {
  overview: 'Visão geral',
  organizations: 'Organizações',
  users: 'Utilizadores',
  modules: 'Módulos',
  integrations: 'Integrações',
  audit: 'Auditoria',
  settings: 'Configurações',
  'how-to': 'Central Como Fazer',
  'module-contract': 'Contrato de Módulo',
};

const ROLE_LABELS: Record<UserRole, string> = {
  administrador_core: 'Administrador do Core',
  gestor_organizacao: 'Gestor de Organização',
  operador: 'Operador',
  auditor: 'Auditor',
};

export const HowToCenterPage: React.FC<HowToCenterPageProps> = ({
  guides,
  help,
  helpGuides,
  completedGuideSteps,
  bookmarkedGuideIds,
  initialGuideId,
  contextRoute,
  onToggleStep,
  onResetProgress,
  onToggleBookmark,
  onNavigate,
}) => {
  const [category, setCategory] = useState<HowToCategory | 'todos'>('todos');
  const [difficulty, setDifficulty] = useState<HowToDifficulty | 'todos'>('todos');
  const [routeFilter, setRouteFilter] = useState<CoreRouteId | 'todas'>('todas');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGuideId, setSelectedGuideId] = useState<string>(
    initialGuideId ?? guides[0]?.id ?? '',
  );
  const [openFaqKey, setOpenFaqKey] = useState<string | null>(null);
  const [confirmResetAllOpen, setConfirmResetAllOpen] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const detailRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialGuideId) {
      setCategory('todos');
      setDifficulty('todos');
      setRouteFilter('todas');
      setOnlyBookmarked(false);
      setSearchQuery('');
      setSelectedGuideId(initialGuideId);
    }
  }, [initialGuideId]);

  const categoryCounts = useMemo(() => getCategoryCounts(guides), [guides]);

  const filteredGuides = useMemo(
    () =>
      filterHowToGuides(guides, {
        category,
        difficulty,
        routeId: routeFilter,
        onlyBookmarked,
        bookmarkedIds: bookmarkedGuideIds,
        query: searchQuery,
      }),
    [guides, category, difficulty, routeFilter, onlyBookmarked, bookmarkedGuideIds, searchQuery],
  );

  useEffect(() => {
    if (filteredGuides.length === 0) return;
    if (!filteredGuides.some((g) => g.id === selectedGuideId)) {
      setSelectedGuideId(filteredGuides[0].id);
    }
  }, [filteredGuides, selectedGuideId]);

  const selectedGuide =
    filteredGuides.find((g) => g.id === selectedGuideId) ?? filteredGuides[0] ?? null;

  const totalProgress = useMemo(
    () => getTotalHowToProgress(guides, completedGuideSteps),
    [guides, completedGuideSteps],
  );

  const selectedProgress = selectedGuide
    ? calculateGuideProgress(selectedGuide, completedGuideSteps[selectedGuide.id])
    : null;

  const isSelectedBookmarked = selectedGuide
    ? bookmarkedGuideIds.includes(selectedGuide.id)
    : false;

  const hasValidContextRoute =
    Boolean(contextRoute) && contextRoute !== 'how-to' && contextRoute !== 'module-contract';

  const resetAllFilters = () => {
    setCategory('todos');
    setDifficulty('todos');
    setRouteFilter('todas');
    setOnlyBookmarked(false);
    setSearchQuery('');
  };

  const handleSelectGuide = (guideId: string) => {
    setSelectedGuideId(guideId);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const pageActions = [
    {
      id: 'cf-all',
      label: 'Todos os guias',
      icon: <BookOpen className="w-4 h-4" />,
      active:
        !onlyBookmarked &&
        routeFilter === 'todas' &&
        category === 'todos' &&
        difficulty === 'todos' &&
        !searchQuery,
      onClick: resetAllFilters,
    },
    {
      id: 'cf-bookmarks',
      label: `Favoritos (${bookmarkedGuideIds.length})`,
      icon: (
        <Bookmark
          className={`w-4 h-4 ${onlyBookmarked ? 'fill-current' : ''}`}
        />
      ),
      active: onlyBookmarked,
      onClick: () => setOnlyBookmarked((prev) => !prev),
    },
    ...(hasValidContextRoute && contextRoute
      ? [
          {
            id: 'cf-context-route',
            label: `Guias de ${ROUTE_LABELS[contextRoute]}`,
            icon: <Compass className="w-4 h-4" />,
            active: routeFilter === contextRoute,
            onClick: () =>
              setRouteFilter((prev) => (prev === contextRoute ? 'todas' : contextRoute)),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        moduleKey="how-to"
        title="Central Como Fazer"
        description="Guias operacionais passo a passo, listas de verificação interativas e respostas rápidas para utilizar todas as áreas do Core Clique SG."
        metadata={[
          `${guides.length} guias disponíveis`,
          `${totalProgress.completedGuides}/${totalProgress.totalGuides} concluídos`,
          `${totalProgress.percentage}% progresso global`,
        ]}
        help={help}
        helpGuides={helpGuides}
        completedGuideSteps={completedGuideSteps}
        actions={pageActions}
        optionsMenuItems={[
          {
            id: 'diff-all',
            label: 'Todos os níveis',
            active: difficulty === 'todos',
            onSelect: () => setDifficulty('todos'),
          },
          {
            id: 'diff-basico',
            label: 'Nível: Básico',
            active: difficulty === 'basico',
            onSelect: () => setDifficulty('basico'),
          },
          {
            id: 'diff-intermedio',
            label: 'Nível: Intermédio',
            active: difficulty === 'intermedio',
            onSelect: () => setDifficulty('intermedio'),
          },
          {
            id: 'diff-tecnico',
            label: 'Nível: Técnico',
            active: difficulty === 'tecnico',
            onSelect: () => setDifficulty('tecnico'),
          },
          {
            id: 'reset-all-progress',
            label: 'Reiniciar progresso dos guias',
            icon: <RotateCcw className="w-4 h-4 text-[#B3261E]" />,
            onSelect: () => setConfirmResetAllOpen(true),
          },
        ]}
      />

      <Tabs
        ariaLabel="Categorias da Central Como Fazer"
        activeId={category}
        onChange={setCategory}
        items={(Object.keys(CATEGORY_LABELS) as (HowToCategory | 'todos')[]).map((cat) => ({
          id: cat,
          label: CATEGORY_LABELS[cat],
          count: categoryCounts[cat],
        }))}
      />

      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="flex-1 max-w-lg">
          <Input
            label="Pesquisar guias e procedimentos"
            placeholder="Ex.: slug, manifesto SDK, offline, auditoria..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leadingIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            label="Nível"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as HowToDifficulty | 'todos')}
            options={[
              { value: 'todos', label: 'Todos os níveis' },
              { value: 'basico', label: 'Básico' },
              { value: 'intermedio', label: 'Intermédio' },
              { value: 'tecnico', label: 'Técnico' },
            ]}
          />
        </div>
        {(routeFilter !== 'todas' || onlyBookmarked || difficulty !== 'todos' || searchQuery) && (
          <Button variant="text" size="sm" onClick={resetAllFilters}>
            Limpar filtros
          </Button>
        )}
      </div>

      {filteredGuides.length === 0 ? (
        <EmptyState
          title="Nenhum guia encontrado para os filtros aplicados"
          description="Ajuste a categoria, o termo de pesquisa ou desative o filtro de favoritos para voltar a listar os guias."
          action={
            <Button variant="tonal" onClick={resetAllFilters}>
              Mostrar todos os guias
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lista de guias (Master) */}
          <div
            ref={listRef}
            className="lg:col-span-5 space-y-2.5 scroll-mt-20"
            role="region"
            aria-label="Lista de guias Como Fazer"
          >
            {filteredGuides.map((guide) => {
              const progress = calculateGuideProgress(guide, completedGuideSteps[guide.id]);
              const isSelected = selectedGuide?.id === guide.id;
              const isBookmarked = bookmarkedGuideIds.includes(guide.id);

              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => handleSelectGuide(guide.id)}
                  aria-pressed={isSelected}
                  className={[
                    'w-full text-left rounded-[20px] border p-4 transition-colors duration-150 cursor-pointer',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]',
                    isSelected
                      ? 'bg-[#E8F0FE]/70 border-[#0B57D0] shadow-[0_1px_3px_rgba(11,87,208,0.12)]'
                      : 'bg-white border-[#DDE3EA] hover:bg-[#F3F6FC] hover:border-[#B8D0FA]',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-2">
                    <MetadataLine
                      items={[
                        CATEGORY_LABELS[guide.category],
                        DIFFICULTY_LABELS[guide.difficulty],
                        `${guide.estimatedMinutes} min`,
                      ]}
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isBookmarked && (
                        <Bookmark
                          className="w-4 h-4 text-[#0B57D0] fill-[#0B57D0]"
                          aria-label="Guia guardado nos favoritos"
                        />
                      )}
                      {progress.isCompleted && (
                        <CheckCircle2
                          className="w-4 h-4 text-[#137333]"
                          aria-label="Guia concluído"
                        />
                      )}
                    </div>
                  </div>

                  <h2 className="text-sm font-semibold text-[#1F1F1F] mt-1.5 leading-snug">
                    {guide.title}
                  </h2>
                  <p className="text-xs text-[#444746] mt-1 leading-relaxed line-clamp-2">
                    {guide.summary}
                  </p>

                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-[#444746] tabular-nums">
                      <span>Área: {ROUTE_LABELS[guide.relatedRoute]}</span>
                      <span>
                        {progress.completedCount}/{progress.totalCount} passos ·{' '}
                        {progress.percentage}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#EEF2F7] overflow-hidden">
                      <div
                        className={[
                          'h-full rounded-full transition-[width] duration-200',
                          progress.isCompleted ? 'bg-[#137333]' : 'bg-[#0B57D0]',
                        ].join(' ')}
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detalhe interativo do guia (Detail) */}
          {selectedGuide && selectedProgress && (
            <div ref={detailRef} className="lg:col-span-7 scroll-mt-20">
              <Card
                variant="outlined"
                padding="lg"
                className="space-y-6"
                aria-label={`Detalhe do guia: ${selectedGuide.title}`}
              >
                <div className="space-y-3 pb-4 border-b border-[#EEF2F7]">
                  <div className="lg:hidden">
                    <Button
                      variant="text"
                      size="sm"
                      leadingIcon={<ArrowLeft className="w-4 h-4" />}
                      onClick={() =>
                        listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                    >
                      Voltar à lista de guias
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                  <MetadataLine
                    items={[
                      CATEGORY_LABELS[selectedGuide.category],
                      DIFFICULTY_LABELS[selectedGuide.difficulty],
                      `~${selectedGuide.estimatedMinutes} min`,
                      `Atualizado em ${selectedGuide.updatedAt}`,
                    ]}
                  />
                  <Badge
                    label={
                      selectedProgress.isCompleted
                        ? 'Concluído'
                        : `${selectedProgress.completedCount}/${selectedProgress.totalCount} passos`
                    }
                    tone={selectedProgress.isCompleted ? 'success' : 'info'}
                  />
                </div>

                <h2 className="text-xl font-semibold text-[#1F1F1F] leading-snug text-balance">
                  {selectedGuide.title}
                </h2>
                <p className="text-sm text-[#444746] leading-relaxed">
                  {selectedGuide.summary}
                </p>

                <MetadataLine
                  items={[
                    `Perfis indicados: ${selectedGuide.audienceRoles
                      .map((r) => ROLE_LABELS[r])
                      .join(', ')}`,
                  ]}
                />

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Button
                    variant="filled"
                    size="sm"
                    trailingIcon={<ArrowUpRight className="w-4 h-4" />}
                    onClick={() => onNavigate(selectedGuide.relatedRoute)}
                  >
                    Executar em {ROUTE_LABELS[selectedGuide.relatedRoute]}
                  </Button>

                  <Button
                    variant="tonal"
                    size="sm"
                    aria-pressed={isSelectedBookmarked}
                    leadingIcon={
                      <Bookmark
                        className={`w-4 h-4 ${isSelectedBookmarked ? 'fill-current' : ''}`}
                      />
                    }
                    onClick={() => onToggleBookmark(selectedGuide.id)}
                  >
                    {isSelectedBookmarked ? 'Nos favoritos' : 'Guardar favorito'}
                  </Button>

                  {selectedProgress.completedCount > 0 && (
                    <Button
                      variant="text"
                      size="sm"
                      leadingIcon={<RotateCcw className="w-4 h-4" />}
                      onClick={() => onResetProgress(selectedGuide.id)}
                    >
                      Reiniciar passos
                    </Button>
                  )}
                </div>
              </div>

              {selectedGuide.prerequisites.length > 0 && (
                <div className="rounded-2xl bg-[#F3F6FC] border border-[#DDE3EA] px-4 py-3.5 space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#041E49]">
                    Pré-requisitos antes de iniciar
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-[#1F1F1F] leading-relaxed">
                    {selectedGuide.prerequisites.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#1F1F1F]">
                    Passos do procedimento
                  </h3>
                  <span className="text-xs font-medium text-[#444746] tabular-nums">
                    {selectedProgress.percentage}% concluído
                  </span>
                </div>

                <div className="divide-y divide-[#EEF2F7] border-t border-b border-[#EEF2F7]">
                  {selectedGuide.steps.map((step, index) => {
                    const checked = (completedGuideSteps[selectedGuide.id] ?? []).includes(
                      step.id,
                    );
                    const stepIndex = String(index + 1).padStart(2, '0');

                    return (
                      <div key={step.id} className="py-4 space-y-2">
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-xs font-semibold text-[#0B57D0] bg-[#E8F0FE] rounded-full w-7 h-7 inline-flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {stepIndex}
                          </span>
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <Checkbox
                              label={step.title}
                              description={step.instruction}
                              checked={checked}
                              onChange={() => onToggleStep(selectedGuide.id, step.id)}
                            />
                            {step.fieldHint && (
                              <div className="ml-8 rounded-xl bg-[#F3F6FC] border border-[#DDE3EA] px-3 py-2 text-xs text-[#041E49] leading-relaxed">
                                <strong>Dica de preenchimento:</strong> {step.fieldHint}
                              </div>
                            )}
                            {step.verificationTip && (
                              <div className="ml-8 rounded-xl bg-[#E6F4EA]/70 border border-[#C6E6CE] px-3 py-2 text-xs text-[#137333] leading-relaxed">
                                <strong>Como confirmar:</strong> {step.verificationTip}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-[#E6F4EA]/60 border border-[#C6E6CE] px-4 py-3.5 flex items-start gap-3">
                <CheckCircle2
                  className="w-4 h-4 text-[#137333] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <div className="text-xs font-semibold text-[#137333]">
                    Resultado esperado
                  </div>
                  <p className="text-xs text-[#1F1F1F] mt-0.5 leading-relaxed">
                    {selectedGuide.expectedOutcome}
                  </p>
                </div>
              </div>

              {selectedGuide.faqs.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-[#EEF2F7]">
                  <h3 className="text-sm font-semibold text-[#1F1F1F]">
                    Perguntas frequentes ({selectedGuide.faqs.length})
                  </h3>
                  <div className="divide-y divide-[#EEF2F7] rounded-2xl border border-[#DDE3EA] bg-[#F8FAFD]">
                    {selectedGuide.faqs.map((faq, idx) => {
                      const faqKey = `${selectedGuide.id}-faq-${idx}`;
                      const isExpanded = openFaqKey === faqKey;
                      return (
                        <div key={faqKey}>
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setOpenFaqKey((prev) => (prev === faqKey ? null : faqKey))
                            }
                            className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[#F3F6FC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]"
                          >
                            <span className="text-sm font-medium text-[#1F1F1F]">
                              {faq.question}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-[#444746] shrink-0 transition-transform duration-150 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                          {isExpanded && (
                            <div className="px-4 pb-3.5 text-xs text-[#444746] leading-relaxed">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmResetAllOpen}
        onClose={() => setConfirmResetAllOpen(false)}
        onConfirm={() => onResetProgress()}
        title="Reiniciar progresso de todos os guias?"
        description="Todas as caixas de verificação marcadas nos guias da Central Como Fazer serão limpas nesta sessão e no navegador."
        tone="danger"
        confirmLabel="Reiniciar tudo"
      />
    </div>
  );
};
