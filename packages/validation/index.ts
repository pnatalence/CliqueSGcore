import type {
  CoreSettings,
  CoreUser,
  DeploymentProfile,
  Organization,
  OrganizationSector,
  UserRole,
} from '../types/index';

export interface ValidationResult<T extends string = string> {
  valid: boolean;
  errors: Partial<Record<T, string>>;
}

export interface OrganizationFormInput {
  name: string;
  slug: string;
  taxId: string;
  sector: OrganizationSector;
  deploymentProfile: DeploymentProfile;
  contactEmail: string;
  country: string;
}

export interface UserFormInput {
  fullName: string;
  email: string;
  role: UserRole;
  organizationId: string;
  department: string;
}

export interface SettingsFormInput {
  platformDisplayName: string;
  timezone: string;
  auditRetentionDays: number;
  sessionTimeoutMinutes: number;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TAX_ID_REGEX = /^[A-Z0-9]{6,15}$/;

export function normalizeSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function validateOrganizationInput(
  input: OrganizationFormInput,
  existingOrganizations: Pick<Organization, 'id' | 'slug'>[] = [],
  editingId?: string,
): ValidationResult<keyof OrganizationFormInput> {
  const errors: Partial<Record<keyof OrganizationFormInput, string>> = {};

  const trimmedName = input.name.trim();
  if (!trimmedName) {
    errors.name = 'O nome da organização é obrigatório.';
  } else if (trimmedName.length < 3) {
    errors.name = 'O nome deve ter pelo menos 3 caracteres.';
  }

  const trimmedSlug = input.slug.trim();
  if (!trimmedSlug) {
    errors.slug = 'O identificador único (slug) é obrigatório.';
  } else if (!SLUG_REGEX.test(trimmedSlug)) {
    errors.slug = 'Utilize apenas letras minúsculas, números e hífenes (ex.: centro-norte).';
  } else if (
    existingOrganizations.some(
      (org) => org.slug.toLowerCase() === trimmedSlug.toLowerCase() && org.id !== editingId,
    )
  ) {
    errors.slug = 'Já existe uma organização registada com este identificador.';
  }

  const normalizedTaxId = input.taxId.trim().toUpperCase();
  if (!normalizedTaxId) {
    errors.taxId = 'O NIF / número fiscal é obrigatório.';
  } else if (!TAX_ID_REGEX.test(normalizedTaxId)) {
    errors.taxId = 'Introduza um identificador fiscal alfanumérico válido (6 a 15 caracteres).';
  }

  const trimmedEmail = input.contactEmail.trim();
  if (!trimmedEmail) {
    errors.contactEmail = 'O e-mail de contacto institucional é obrigatório.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.contactEmail = 'O endereço de e-mail não apresenta um formato válido.';
  }

  if (!input.country.trim()) {
    errors.country = 'O país é obrigatório.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateUserInput(
  input: UserFormInput,
  existingUsers: Pick<CoreUser, 'id' | 'email'>[] = [],
  editingId?: string,
): ValidationResult<keyof UserFormInput> {
  const errors: Partial<Record<keyof UserFormInput, string>> = {};

  const trimmedName = input.fullName.trim();
  if (!trimmedName) {
    errors.fullName = 'O nome completo é obrigatório.';
  } else if (trimmedName.length < 3) {
    errors.fullName = 'O nome deve ter pelo menos 3 caracteres.';
  }

  const trimmedEmail = input.email.trim().toLowerCase();
  if (!trimmedEmail) {
    errors.email = 'O endereço de e-mail é obrigatório.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Introduza um endereço de e-mail válido.';
  } else if (
    existingUsers.some(
      (user) => user.email.toLowerCase() === trimmedEmail && user.id !== editingId,
    )
  ) {
    errors.email = 'Já existe um utilizador registado com este e-mail.';
  }

  if (!input.organizationId.trim()) {
    errors.organizationId = 'Selecione a organização associada ao utilizador.';
  }

  if (!input.role) {
    errors.role = 'Selecione um perfil de acesso.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateSettingsInput(
  input: SettingsFormInput,
): ValidationResult<keyof CoreSettings> {
  const errors: Partial<Record<keyof CoreSettings, string>> = {};

  if (!input.platformDisplayName.trim()) {
    errors.platformDisplayName = 'O nome da instância é obrigatório.';
  } else if (input.platformDisplayName.trim().length < 3) {
    errors.platformDisplayName = 'O nome da instância deve ter pelo menos 3 caracteres.';
  }

  if (!input.timezone.trim()) {
    errors.timezone = 'O fuso horário é obrigatório.';
  }

  if (
    !Number.isFinite(input.auditRetentionDays) ||
    input.auditRetentionDays < 30 ||
    input.auditRetentionDays > 3650
  ) {
    errors.auditRetentionDays = 'A retenção de auditoria deve situar-se entre 30 e 3650 dias.';
  }

  if (
    !Number.isFinite(input.sessionTimeoutMinutes) ||
    input.sessionTimeoutMinutes < 5 ||
    input.sessionTimeoutMinutes > 480
  ) {
    errors.sessionTimeoutMinutes = 'O tempo limite de sessão deve situar-se entre 5 e 480 minutos.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
