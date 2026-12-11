// ==============================================================================
// CLIQUE SG — SEED DE DESENVOLVIMENTO (Fase 2.1)
// AVISO OBRIGATÓRIO: Estes dados destinam-se exclusivamente a desenvolvimento local.
// Nunca executar em ambientes de produção.
// ==============================================================================

import { PrismaClient, UserRole, UserStatus, OrganizationStatus, DeploymentProfile } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('[SEED] A iniciar seed de dados de desenvolvimento do Clique SG...');

  const devAdminPassword = process.env.SEED_PLATFORM_ADMIN_PASSWORD;
  if (!devAdminPassword || devAdminPassword.trim().length === 0) {
    throw new Error(
      'FALHA NO SEED DE DESENVOLVIMENTO: A variável de ambiente SEED_PLATFORM_ADMIN_PASSWORD é obrigatória ' +
        'e não foi fornecida no ambiente (.env). Defina uma palavra-passe de desenvolvimento para continuar.',
    );
  }

  // Ativar temporariamente bypass_rls na sessão do seed para provisionar dados estruturais
  await prisma.$executeRawUnsafe("SET app.bypass_rls = 'on';");

  try {
    // 1. Organização de demonstração
    const demoOrg = await prisma.organization.upsert({
      where: { slug: 'centro-demo-desenvolvimento' },
      update: {
        name: 'Centro Demo — desenvolvimento',
        taxId: '999999990',
        sector: 'Educação e Formação Profissional (Demonstração)',
        deploymentProfile: DeploymentProfile.CLOUD,
        contactEmail: 'admin.demo@clique.local',
        country: 'Angola',
        currency: 'AOA',
        status: OrganizationStatus.ATIVA,
      },
      create: {
        name: 'Centro Demo — desenvolvimento',
        slug: 'centro-demo-desenvolvimento',
        taxId: '999999990',
        sector: 'Educação e Formação Profissional (Demonstração)',
        deploymentProfile: DeploymentProfile.CLOUD,
        contactEmail: 'admin.demo@clique.local',
        country: 'Angola',
        currency: 'AOA',
        status: OrganizationStatus.ATIVA,
      },
    });

    console.log(`[SEED] Organização demonstrativa assegurada: ${demoOrg.name} (${demoOrg.id})`);

    // 2. Hash da palavra-passe com Argon2id
    const passwordHash = await argon2.hash(devAdminPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    // 3. Utilizador platform_admin de desenvolvimento
    const devAdminUser = await prisma.coreUser.upsert({
      where: {
        organizationId_email: {
          organizationId: demoOrg.id,
          email: 'admin.demo@clique.local',
        },
      },
      update: {
        fullName: 'Administrador de Plataforma (Demonstração)',
        passwordHash,
        role: UserRole.platform_admin,
        status: UserStatus.ATIVO,
      },
      create: {
        fullName: 'Administrador de Plataforma (Demonstração)',
        email: 'admin.demo@clique.local',
        passwordHash,
        role: UserRole.platform_admin,
        status: UserStatus.ATIVO,
        organizationId: demoOrg.id,
        mfaEnabled: false,
      },
    });

    console.log(`[SEED] Utilizador platform_admin demonstrativo criado/atualizado: ${devAdminUser.email}`);

    // 4. Registo de auditoria da inicialização
    await prisma.auditLog.create({
      data: {
        actor: 'seed:system',
        action: 'INITIALIZE_DEV_SEED',
        entity: 'Organization',
        entityId: demoOrg.id,
        organizationId: demoOrg.id,
        metadata: {
          environment: 'local_development',
          note: 'Dados demonstrativos de desenvolvimento gerados via seed.ts',
          timestamp: new Date().toISOString(),
        },
      },
    });

    console.log('[SEED] Registo de auditoria inicial gravado.');
    console.log('[SEED] Seed de desenvolvimento concluído com sucesso.');
  } finally {
    await prisma.$executeRawUnsafe('RESET app.bypass_rls;');
  }
}

main()
  .catch((e) => {
    console.error('[SEED ERRO]', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
