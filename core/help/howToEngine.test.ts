import test from 'node:test';
import assert from 'node:assert/strict';
import type { ContextualHelpEntry, HowToGuide } from '../../packages/types/index';
import {
  calculateGuideProgress,
  filterHowToGuides,
  getCategoryCounts,
  getContextualGuidesForRoute,
  getTotalHowToProgress,
} from './howToEngine';

const SAMPLE_GUIDES: HowToGuide[] = [
  {
    id: 'guide-org-create',
    title: 'Registar nova organização com slug único',
    summary: 'Aprenda a criar uma organização e configurar o perfil de implantação.',
    category: 'organizacoes',
    relatedRoute: 'organizations',
    difficulty: 'basico',
    estimatedMinutes: 3,
    audienceRoles: ['administrador_core'],
    prerequisites: ['Acesso à área de Organizações'],
    steps: [
      {
        id: 'step-1',
        title: 'Abrir formulário',
        instruction: 'Clique em Nova organização no topo da página.',
      },
      {
        id: 'step-2',
        title: 'Preencher NIF e slug',
        instruction: 'Introduza o identificador fiscal e confirme o slug.',
        fieldHint: 'Use apenas minúsculas e hífenes.',
      },
    ],
    expectedOutcome: 'Organização fica disponível no seletor global.',
    faqs: [
      {
        question: 'Posso alterar o slug depois?',
        answer: 'Em produção, o slug técnico funciona como chave de isolamento.',
      },
    ],
    updatedAt: '2026-12-10',
  },
  {
    id: 'guide-mod-deps',
    title: 'Resolver dependências antes de desativar módulos',
    summary: 'Verifique módulos dependentes antes de suspender extensões base.',
    category: 'modulos_sdk',
    relatedRoute: 'modules',
    difficulty: 'tecnico',
    estimatedMinutes: 5,
    audienceRoles: ['administrador_core', 'gestor_organizacao'],
    prerequisites: [],
    steps: [
      {
        id: 'step-a',
        title: 'Inspecionar manifesto SDK',
        instruction: 'Abra Ver manifesto SDK no cartão do módulo.',
      },
    ],
    expectedOutcome: 'Desativação segura sem quebrar módulos dependentes.',
    faqs: [],
    updatedAt: '2026-12-10',
  },
];

test('filterHowToGuides performs accent-insensitive search and category/difficulty filtering', () => {
  const byAccentInsensitive = filterHowToGuides(SAMPLE_GUIDES, {
    query: 'organizacao',
  });
  assert.equal(byAccentInsensitive.length, 1);
  assert.equal(byAccentInsensitive[0].id, 'guide-org-create');

  const byFaqMatch = filterHowToGuides(SAMPLE_GUIDES, {
    query: 'chave de isolamento',
  });
  assert.equal(byFaqMatch.length, 1);
  assert.equal(byFaqMatch[0].id, 'guide-org-create');

  const byDifficulty = filterHowToGuides(SAMPLE_GUIDES, {
    difficulty: 'tecnico',
  });
  assert.equal(byDifficulty.length, 1);
  assert.equal(byDifficulty[0].id, 'guide-mod-deps');

  const byBookmarks = filterHowToGuides(SAMPLE_GUIDES, {
    onlyBookmarked: true,
    bookmarkedIds: ['guide-mod-deps'],
  });
  assert.equal(byBookmarks.length, 1);
  assert.equal(byBookmarks[0].id, 'guide-mod-deps');
});

test('getContextualGuidesForRoute prioritizes recommendedGuideIds and avoids duplicates', () => {
  const helpEntry: ContextualHelpEntry = {
    routeId: 'organizations',
    title: 'Ajuda',
    summary: 'Resumo',
    purpose: 'Objetivo',
    keyControls: [],
    quickTips: [],
    recommendedGuideIds: ['guide-mod-deps', 'guide-org-create'],
    aiReadinessNote: 'Pronto para IA',
  };

  const result = getContextualGuidesForRoute(SAMPLE_GUIDES, helpEntry);
  assert.deepEqual(
    result.map((g) => g.id),
    ['guide-mod-deps', 'guide-org-create'],
  );
});

test('calculateGuideProgress and getTotalHowToProgress ignore stale step IDs and compute percentages', () => {
  const partial = calculateGuideProgress(SAMPLE_GUIDES[0], ['step-1', 'stale-step']);
  assert.equal(partial.completedCount, 1);
  assert.equal(partial.totalCount, 2);
  assert.equal(partial.percentage, 50);
  assert.equal(partial.isCompleted, false);

  const complete = calculateGuideProgress(SAMPLE_GUIDES[0], ['step-1', 'step-2']);
  assert.equal(complete.isCompleted, true);
  assert.equal(complete.percentage, 100);

  const total = getTotalHowToProgress(SAMPLE_GUIDES, {
    'guide-org-create': ['step-1', 'step-2'],
    'guide-mod-deps': [],
  });
  assert.equal(total.completedGuides, 1);
  assert.equal(total.totalGuides, 2);
  assert.equal(total.completedSteps, 2);
  assert.equal(total.totalSteps, 3);
  assert.equal(total.percentage, 67);
});

test('getCategoryCounts counts all categories accurately', () => {
  const counts = getCategoryCounts(SAMPLE_GUIDES);
  assert.equal(counts.todos, 2);
  assert.equal(counts.organizacoes, 1);
  assert.equal(counts.modulos_sdk, 1);
  assert.equal(counts.utilizadores, 0);
});
