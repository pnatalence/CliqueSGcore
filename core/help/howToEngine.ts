import type {
  ContextualHelpEntry,
  CoreRouteId,
  HowToCategory,
  HowToDifficulty,
  HowToGuide,
} from '../../packages/types/index';

export interface HowToFilterOptions {
  category?: HowToCategory | 'todos';
  difficulty?: HowToDifficulty | 'todos';
  routeId?: CoreRouteId | 'todas';
  onlyBookmarked?: boolean;
  bookmarkedIds?: string[];
  query?: string;
}

export interface GuideProgressSummary {
  completedCount: number;
  totalCount: number;
  percentage: number;
  isCompleted: boolean;
}

export interface TotalHowToProgress {
  completedGuides: number;
  totalGuides: number;
  completedSteps: number;
  totalSteps: number;
  percentage: number;
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterHowToGuides(
  guides: HowToGuide[],
  options: HowToFilterOptions = {},
): HowToGuide[] {
  const {
    category = 'todos',
    difficulty = 'todos',
    routeId = 'todas',
    onlyBookmarked = false,
    bookmarkedIds = [],
    query = '',
  } = options;

  const normalizedQuery = normalizeSearchText(query);
  const bookmarkSet = new Set(bookmarkedIds);

  return guides.filter((guide) => {
    if (category !== 'todos' && guide.category !== category) {
      return false;
    }
    if (difficulty !== 'todos' && guide.difficulty !== difficulty) {
      return false;
    }
    if (routeId !== 'todas' && guide.relatedRoute !== routeId) {
      return false;
    }
    if (onlyBookmarked && !bookmarkSet.has(guide.id)) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const searchableParts = [
      guide.title,
      guide.summary,
      guide.expectedOutcome,
      ...guide.prerequisites,
      ...guide.steps.flatMap((step) => [
        step.title,
        step.instruction,
        step.fieldHint ?? '',
        step.verificationTip ?? '',
      ]),
      ...guide.faqs.flatMap((faq) => [faq.question, faq.answer]),
    ];

    return searchableParts.some((part) =>
      normalizeSearchText(part).includes(normalizedQuery),
    );
  });
}

export function getContextualGuidesForRoute(
  guides: HowToGuide[],
  helpEntry: ContextualHelpEntry,
): HowToGuide[] {
  const guideMap = new Map(guides.map((g) => [g.id, g]));
  const prioritized: HowToGuide[] = [];
  const seen = new Set<string>();

  for (const id of helpEntry.recommendedGuideIds) {
    const match = guideMap.get(id);
    if (match && !seen.has(match.id)) {
      prioritized.push(match);
      seen.add(match.id);
    }
  }

  for (const guide of guides) {
    if (guide.relatedRoute === helpEntry.routeId && !seen.has(guide.id)) {
      prioritized.push(guide);
      seen.add(guide.id);
    }
  }

  return prioritized;
}

export function calculateGuideProgress(
  guide: HowToGuide,
  completedStepIds: string[] = [],
): GuideProgressSummary {
  const totalCount = guide.steps.length;
  if (totalCount === 0) {
    return {
      completedCount: 0,
      totalCount: 0,
      percentage: 0,
      isCompleted: false,
    };
  }

  const validStepSet = new Set(guide.steps.map((s) => s.id));
  const uniqueCompleted = new Set(
    completedStepIds.filter((stepId) => validStepSet.has(stepId)),
  );
  const completedCount = uniqueCompleted.size;
  const percentage = Math.round((completedCount / totalCount) * 100);

  return {
    completedCount,
    totalCount,
    percentage,
    isCompleted: completedCount === totalCount,
  };
}

export function getCategoryCounts(
  guides: HowToGuide[],
): Record<HowToCategory | 'todos', number> {
  const counts: Record<HowToCategory | 'todos', number> = {
    todos: guides.length,
    primeiros_passos: 0,
    organizacoes: 0,
    utilizadores: 0,
    modulos_sdk: 0,
    integracoes_seguranca: 0,
    operacao_offline: 0,
  };

  for (const guide of guides) {
    counts[guide.category] += 1;
  }

  return counts;
}

export function getTotalHowToProgress(
  guides: HowToGuide[],
  completedStepsByGuide: Record<string, string[]>,
): TotalHowToProgress {
  let completedGuides = 0;
  let completedSteps = 0;
  let totalSteps = 0;

  for (const guide of guides) {
    const summary = calculateGuideProgress(guide, completedStepsByGuide[guide.id]);
    totalSteps += summary.totalCount;
    completedSteps += summary.completedCount;
    if (summary.isCompleted && summary.totalCount > 0) {
      completedGuides += 1;
    }
  }

  return {
    completedGuides,
    totalGuides: guides.length,
    completedSteps,
    totalSteps,
    percentage: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
  };
}
