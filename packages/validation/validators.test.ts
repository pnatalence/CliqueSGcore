import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSlug,
  validateOrganizationInput,
  validateSettingsInput,
  validateUserInput,
} from './index';

test('normalizeSlug normalizes accents and spaces cleanly', () => {
  assert.equal(normalizeSlug('Centro de Formação Atlântico'), 'centro-de-formacao-atlantico');
  assert.equal(normalizeSlug('  Clínica São João  '), 'clinica-sao-joao');
});

test('validateOrganizationInput rejects missing required fields and duplicate slugs', () => {
  const emptyResult = validateOrganizationInput({
    name: '',
    slug: '',
    taxId: '',
    sector: 'formacao',
    deploymentProfile: 'cloud',
    contactEmail: 'invalid-email',
    country: '',
  });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.slug);
  assert.ok(emptyResult.errors.taxId);
  assert.ok(emptyResult.errors.contactEmail);
  assert.ok(emptyResult.errors.country);

  const duplicateResult = validateOrganizationInput(
    {
      name: 'Nova Entidade',
      slug: 'pn-clique-demo',
      taxId: '509123456',
      sector: 'empresa',
      deploymentProfile: 'cloud',
      contactEmail: 'contacto@entidade.pt',
      country: 'Portugal',
    },
    [{ id: 'org-1', slug: 'pn-clique-demo' }],
  );
  assert.equal(duplicateResult.valid, false);
  assert.ok(duplicateResult.errors.slug);
});

test('validateOrganizationInput accepts valid data and allows editing own slug', () => {
  const result = validateOrganizationInput(
    {
      name: 'Academia Atlântico',
      slug: 'academia-atlantico',
      taxId: 'PT509887766',
      sector: 'formacao',
      deploymentProfile: 'offline_lan',
      contactEmail: 'geral@academia.pt',
      country: 'Portugal',
    },
    [{ id: 'org-1', slug: 'academia-atlantico' }],
    'org-1',
  );
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('validateUserInput validates required fields and duplicate email', () => {
  const invalid = validateUserInput(
    {
      fullName: 'Jo',
      email: 'duplicado@pnclique.pt',
      role: 'operador',
      organizationId: '',
      department: '',
    },
    [{ id: 'u-1', email: 'duplicado@pnclique.pt' }],
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.organizationId);

  const valid = validateUserInput(
    {
      fullName: 'Mariana Ferreira',
      email: 'mariana@pnclique.pt',
      role: 'gestor_organizacao',
      organizationId: 'org-1',
      department: 'Operações',
    },
    [{ id: 'u-1', email: 'outro@pnclique.pt' }],
  );
  assert.equal(valid.valid, true);
});

test('validateSettingsInput enforces retention and session timeout bounds', () => {
  const invalid = validateSettingsInput({
    platformDisplayName: 'AB',
    timezone: '',
    auditRetentionDays: 10,
    sessionTimeoutMinutes: 2,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.platformDisplayName);
  assert.ok(invalid.errors.timezone);
  assert.ok(invalid.errors.auditRetentionDays);
  assert.ok(invalid.errors.sessionTimeoutMinutes);

  const valid = validateSettingsInput({
    platformDisplayName: 'Clique SG Core',
    timezone: 'Europe/Lisbon',
    auditRetentionDays: 365,
    sessionTimeoutMinutes: 60,
  });
  assert.equal(valid.valid, true);
});
