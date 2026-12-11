import {
  CORE_VERSION,
  type DeploymentProfile,
  type ModuleCategory,
  type ModuleManifest,
  type ModuleStatus,
} from '../types/index';

export interface SemverParts {
  major: number;
  minor: number;
  patch: number;
}

export function parseSemver(version: string): SemverParts | null {
  const clean = version.trim().replace(/^v/, '');
  const match = clean.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

export function compareSemver(a: string, b: string): number {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return 0;
  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  return pa.patch - pb.patch;
}

export interface CompatibilityReport {
  compatible: boolean;
  reasons: string[];
}

/**
 * Avalia se um módulo é compatível com a versão atual do Core e modo de implantação.
 */
export function evaluateModuleCompatibility(
  manifest: Pick<ModuleManifest, 'compatibility' | 'databaseAccessPolicy'>,
  coreVersion: string = CORE_VERSION,
  deploymentMode?: DeploymentProfile,
): CompatibilityReport {
  const reasons: string[] = [];

  if (manifest.databaseAccessPolicy !== 'api_gateway_only') {
    reasons.push('Política de acesso inválida: módulos externos só podem aceder via API.');
  }

  if (compareSemver(coreVersion, manifest.compatibility.minCoreVersion) < 0) {
    reasons.push(
      `Requer Core >= v${manifest.compatibility.minCoreVersion} (atual: v${coreVersion}).`,
    );
  }

  if (
    manifest.compatibility.maxCoreVersion &&
    compareSemver(coreVersion, manifest.compatibility.maxCoreVersion) > 0
  ) {
    reasons.push(
      `Compatível apenas até Core v${manifest.compatibility.maxCoreVersion} (atual: v${coreVersion}).`,
    );
  }

  if (deploymentMode && !manifest.compatibility.supportedModes.includes(deploymentMode)) {
    reasons.push(`Não suporta o perfil de implantação "${deploymentMode}".`);
  }

  return {
    compatible: reasons.length === 0,
    reasons,
  };
}

/**
 * Verifica se um módulo instalado pode ser desativado sem quebrar dependentes ativos.
 */
export function findActiveDependents(
  targetModuleId: string,
  allModules: ModuleManifest[],
): ModuleManifest[] {
  return allModules.filter((mod) => {
    const isActive = mod.status === 'instalado' || mod.status === 'atualizacao_disponivel';
    if (!isActive || mod.id === targetModuleId) return false;
    return mod.dependencies.some((dep) => dep.moduleId === targetModuleId && dep.required);
  });
}

export interface ModuleFilterCriteria {
  query?: string;
  category?: ModuleCategory | 'todos';
  status?: ModuleStatus | 'todos';
}

export function filterModules(
  modules: ModuleManifest[],
  criteria: ModuleFilterCriteria,
): ModuleManifest[] {
  const normalizedQuery = (criteria.query ?? '').trim().toLowerCase();
  return modules.filter((mod) => {
    if (criteria.category && criteria.category !== 'todos' && mod.category !== criteria.category) {
      return false;
    }
    if (criteria.status && criteria.status !== 'todos' && mod.status !== criteria.status) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = `${mod.name} ${mod.description} ${mod.vendor} ${mod.id}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}
