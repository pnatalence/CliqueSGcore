import test from 'node:test';
import assert from 'node:assert/strict';
import {
  coreReducer,
  createInitialCoreState,
  getCoreOverviewStats,
} from './coreReducer';

test('coreReducer switches active organization and logs audit event', () => {
  const initial = createInitialCoreState();
  const next = coreReducer(initial, {
    type: 'SET_ACTIVE_ORGANIZATION',
    organizationId: 'org-clinica-atlantico',
  });
  assert.equal(next.activeOrganizationId, 'org-clinica-atlantico');
  assert.equal(next.auditLogs.length, initial.auditLogs.length + 1);
  assert.equal(next.auditLogs[0].origin, 'sessao_local');
});

test('coreReducer blocks disabling a module when active modules depend on it', () => {
  const initial = createInitialCoreState();
  // mod-identidade-portal is required by mod-documentos-centro (atualizacao_disponivel)
  const attempt = coreReducer(initial, {
    type: 'TOGGLE_MODULE_ACTIVE',
    moduleId: 'mod-identidade-portal',
  });
  const portal = attempt.modules.find((m) => m.id === 'mod-identidade-portal');
  assert.equal(portal?.status, 'instalado');
});

test('coreReducer toggles independent installed module and updates overview stats', () => {
  const initial = createInitialCoreState();
  const beforeStats = getCoreOverviewStats(initial);

  const afterDisable = coreReducer(initial, {
    type: 'TOGGLE_MODULE_ACTIVE',
    moduleId: 'mod-relatorios-executivos',
  });
  const afterStats = getCoreOverviewStats(afterDisable);
  assert.equal(afterStats.installedModulesCount, beforeStats.installedModulesCount - 1);

  const afterEnable = coreReducer(afterDisable, {
    type: 'TOGGLE_MODULE_ACTIVE',
    moduleId: 'mod-relatorios-executivos',
  });
  assert.equal(
    getCoreOverviewStats(afterEnable).installedModulesCount,
    beforeStats.installedModulesCount,
  );
});

test('coreReducer adds organization and user cleanly', () => {
  const initial = createInitialCoreState();
  const withOrg = coreReducer(initial, {
    type: 'ADD_ORGANIZATION',
    organization: {
      id: 'org-test',
      name: 'Centro Teste',
      slug: 'centro-teste',
      taxId: 'PT509999999',
      sector: 'formacao',
      deploymentProfile: 'cloud',
      contactEmail: 'teste@centro.pt',
      country: 'Portugal',
      status: 'ativa',
      createdAt: '2026-12-10',
      isDemo: true,
    },
  });
  assert.equal(withOrg.organizations.length, initial.organizations.length + 1);

  const withUser = coreReducer(withOrg, {
    type: 'ADD_USER',
    user: {
      id: 'usr-test',
      fullName: 'Ana Teste',
      email: 'ana@centro.pt',
      role: 'operador',
      organizationId: 'org-test',
      status: 'ativo',
      lastActivityLabel: 'Agora',
      isDemo: true,
    },
  });
  assert.equal(withUser.users.length, initial.users.length + 1);
});

test('coreReducer tracks How-To Center step completion, reset, and bookmarks', () => {
  const initial = createInitialCoreState();
  const s1 = coreReducer(initial, {
    type: 'TOGGLE_HOWTO_STEP',
    guideId: 'cf-create-organization',
    stepId: 'step-click-new-org',
  });
  assert.deepEqual(s1.completedGuideSteps['cf-create-organization'], ['step-click-new-org']);

  const s2 = coreReducer(s1, {
    type: 'TOGGLE_HOWTO_STEP',
    guideId: 'cf-create-organization',
    stepId: 'step-click-new-org',
  });
  assert.deepEqual(s2.completedGuideSteps['cf-create-organization'], []);

  const s3 = coreReducer(s1, {
    type: 'RESET_HOWTO_PROGRESS',
    guideId: 'cf-create-organization',
  });
  assert.equal(s3.completedGuideSteps['cf-create-organization'], undefined);

  const b1 = coreReducer(initial, {
    type: 'TOGGLE_BOOKMARK_GUIDE',
    guideId: 'cf-create-organization',
  });
  assert.deepEqual(b1.bookmarkedGuideIds, ['cf-create-organization']);

  const b2 = coreReducer(b1, {
    type: 'TOGGLE_BOOKMARK_GUIDE',
    guideId: 'cf-create-organization',
  });
  assert.deepEqual(b2.bookmarkedGuideIds, []);
});
