import test from 'node:test';
import assert from 'node:assert/strict';
import type { ModuleManifest } from '../types/index';
import {
  compareSemver,
  evaluateModuleCompatibility,
  filterModules,
  findActiveDependents,
} from './index';

const baseModule: ModuleManifest = {
  id: 'mod-core-audit-bridge',
  name: 'Ponte de Auditoria',
  description: 'Exportação estruturada de registos.',
  vendor: 'PN Clique',
  version: '1.0.0',
  category: 'oficiais',
  status: 'instalado',
  licenseType: 'core_incluido',
  compatibility: {
    minCoreVersion: '0.1.0',
    supportedModes: ['cloud', 'offline_lan', 'offline_individual'],
  },
  dependencies: [],
  permissions: [],
  operations: [],
  settingsSchema: [],
  databaseAccessPolicy: 'api_gateway_only',
  isDemo: true,
};

test('compareSemver orders versions accurately', () => {
  assert.equal(compareSemver('0.1.0', '0.1.0'), 0);
  assert.ok(compareSemver('0.2.0', '0.1.9') > 0);
  assert.ok(compareSemver('0.1.0', '1.0.0') < 0);
});

test('evaluateModuleCompatibility detects incompatible Core version and unsupported deployment mode', () => {
  const futureModule: ModuleManifest = {
    ...baseModule,
    id: 'mod-future',
    compatibility: {
      minCoreVersion: '1.2.0',
      supportedModes: ['cloud'],
    },
  };

  const report = evaluateModuleCompatibility(futureModule, '0.1.0', 'offline_lan');
  assert.equal(report.compatible, false);
  assert.equal(report.reasons.length, 2);
});

test('findActiveDependents prevents disabling required base modules', () => {
  const dependent: ModuleManifest = {
    ...baseModule,
    id: 'mod-child',
    name: 'Módulo Dependente',
    status: 'instalado',
    dependencies: [{ moduleId: 'mod-core-audit-bridge', minVersion: '1.0.0', required: true }],
  };
  const inactiveDependent: ModuleManifest = {
    ...baseModule,
    id: 'mod-inactive-child',
    status: 'desativado',
    dependencies: [{ moduleId: 'mod-core-audit-bridge', minVersion: '1.0.0', required: true }],
  };

  const dependents = findActiveDependents('mod-core-audit-bridge', [
    baseModule,
    dependent,
    inactiveDependent,
  ]);
  assert.equal(dependents.length, 1);
  assert.equal(dependents[0].id, 'mod-child');
});

test('filterModules filters by category, status, and query', () => {
  const list: ModuleManifest[] = [
    baseModule,
    {
      ...baseModule,
      id: 'mod-ext',
      name: 'Conector Externo',
      vendor: 'Parceiro X',
      category: 'externos',
      status: 'disponivel',
    },
  ];

  assert.equal(filterModules(list, { category: 'externos' }).length, 1);
  assert.equal(filterModules(list, { status: 'instalado' }).length, 1);
  assert.equal(filterModules(list, { query: 'parceiro' }).length, 1);
  assert.equal(filterModules(list, { query: 'inexistente' }).length, 0);
});
