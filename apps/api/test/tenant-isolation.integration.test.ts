import test, { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { PrismaClient, UserRole, UserStatus, OrganizationStatus, DeploymentProfile } from '@prisma/client';
import { TenantContextService } from '../src/prisma/tenant-context.service';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Tenant Isolation Integration Test (PostgreSQL RLS)', () => {
  let prisma: PrismaService;
  let tenantService: TenantContextService;
  let orgAId: string;
  let orgBId: string;
  const runId = Math.random().toString(36).substring(2, 8);

  before(async () => {
    prisma = new PrismaService();
    await prisma.$connect();
    tenantService = new TenantContextService(prisma);

    // Permitir temporariamente criação de dados estruturais de teste via bypass_rls
    await prisma.$executeRawUnsafe("SET app.bypass_rls = 'on';");

    try {
      // 1. Criar Organização A de teste
      const orgA = await prisma.organization.create({
        data: {
          name: `Entidade Teste Alpha ${runId}`,
          slug: `teste-alpha-${runId}`,
          taxId: `NIF-A-${runId}`,
          sector: 'Ensino Superior',
          country: 'Angola',
          currency: 'AOA',
          contactEmail: `alpha-${runId}@clique.local`,
          deploymentProfile: DeploymentProfile.CLOUD,
          status: OrganizationStatus.ATIVA,
        },
      });
      orgAId = orgA.id;

      // 2. Criar Organização B de teste
      const orgB = await prisma.organization.create({
        data: {
          name: `Entidade Teste Beta ${runId}`,
          slug: `teste-beta-${runId}`,
          taxId: `NIF-B-${runId}`,
          sector: 'Saúde & Clínicas',
          country: 'Angola',
          currency: 'AOA',
          contactEmail: `beta-${runId}@clique.local`,
          deploymentProfile: DeploymentProfile.CLOUD,
          status: OrganizationStatus.ATIVA,
        },
      });
      orgBId = orgB.id;

      // 3. Inserir utilizadores na Organização A
      await prisma.coreUser.create({
        data: {
          fullName: 'Docente Alpha Um',
          email: `docente1-${runId}@alpha.local`,
          passwordHash: 'dummy_hash_for_test',
          role: UserRole.formador,
          status: UserStatus.ATIVO,
          organizationId: orgAId,
        },
      });

      await prisma.coreUser.create({
        data: {
          fullName: 'Docente Alpha Dois',
          email: `docente2-${runId}@alpha.local`,
          passwordHash: 'dummy_hash_for_test',
          role: UserRole.formador,
          status: UserStatus.ATIVO,
          organizationId: orgAId,
        },
      });

      // 4. Inserir utilizador na Organização B
      await prisma.coreUser.create({
        data: {
          fullName: 'Gestor Beta Um',
          email: `gestor1-${runId}@beta.local`,
          passwordHash: 'dummy_hash_for_test',
          role: UserRole.org_admin,
          status: UserStatus.ATIVO,
          organizationId: orgBId,
        },
      });
    } finally {
      await prisma.$executeRawUnsafe('RESET app.bypass_rls;');
    }
  });

  after(async () => {
    if (prisma) {
      await prisma.$executeRawUnsafe("SET app.bypass_rls = 'on';");
      try {
        if (orgAId) {
          await prisma.coreUser.deleteMany({ where: { organizationId: orgAId } });
          await prisma.organization.delete({ where: { id: orgAId } }).catch(() => null);
        }
        if (orgBId) {
          await prisma.coreUser.deleteMany({ where: { organizationId: orgBId } });
          await prisma.organization.delete({ where: { id: orgBId } }).catch(() => null);
        }
      } finally {
        await prisma.$executeRawUnsafe('RESET app.bypass_rls;');
        await prisma.$disconnect();
      }
    }
  });

  it('Guarda de segurança: a ligação da aplicação não pode ser superutilizador nem ter BYPASSRLS', async () => {
    const roles = await prisma.$queryRaw<
      Array<{ rolname: string; rolsuper: boolean; rolbypassrls: boolean }>
    >`SELECT rolname, rolsuper, rolbypassrls FROM pg_roles WHERE rolname = current_user`;

    assert.equal(roles.length, 1, 'Deve existir exatamente um registo em pg_roles para current_user');
    const currentRole = roles[0];

    assert.equal(
      currentRole.rolsuper,
      false,
      `FALHA DE SEGURANÇA: A aplicação está ligada como superutilizador (${currentRole.rolname}). ` +
        'Superutilizadores ignoram Row-Level Security. Utilize o papel clique_app em DATABASE_URL.',
    );
    assert.equal(
      currentRole.rolbypassrls,
      false,
      `FALHA DE SEGURANÇA: O papel ${currentRole.rolname} possui BYPASSRLS, anulando o isolamento multi-tenant. ` +
        'A aplicação deve ligar-se com um papel NOBYPASSRLS (clique_app).',
    );
  });

  it('Consulta no contexto da Organização A devolve apenas utilizadores da Org A', async () => {
    const usersInOrgA = await tenantService.runWithTenant(orgAId, async (tx) => {
      return tx.coreUser.findMany({
        where: {
          email: { contains: runId },
        },
      });
    });

    assert.equal(usersInOrgA.length, 2, 'Devem ser devolvidos exatamente os 2 utilizadores da Organização A');
    assert.ok(
      usersInOrgA.every((u) => u.organizationId === orgAId),
      'Todos os utilizadores devolvidos devem pertencer estritamente à Organização A',
    );
    assert.ok(
      !usersInOrgA.some((u) => u.organizationId === orgBId),
      'Nenhum utilizador da Organização B pode constar na resposta do contexto da Org A',
    );
  });

  it('Consulta no contexto da Organização B devolve apenas utilizadores da Org B', async () => {
    const usersInOrgB = await tenantService.runWithTenant(orgBId, async (tx) => {
      return tx.coreUser.findMany({
        where: {
          email: { contains: runId },
        },
      });
    });

    assert.equal(usersInOrgB.length, 1, 'Deve ser devolvido apenas o utilizador da Organização B');
    assert.equal(usersInOrgB[0].organizationId, orgBId);
    assert.equal(usersInOrgB[0].email, `gestor1-${runId}@beta.local`);
  });

  it('Consulta sem contexto de tenant (app.current_org não definido) não devolve linhas protegidas por RLS', async () => {
    // Quando executado sem set_config('app.current_org'), o RLS bloqueia o acesso
    const usersWithoutContext = await prisma.coreUser.findMany({
      where: {
        email: { contains: runId },
      },
    });

    assert.equal(
      usersWithoutContext.length,
      0,
      'Sem contexto de tenant definido na sessão, a política RLS deve barrar e devolver 0 linhas',
    );
  });

  it('Tentativa de acesso direto por ID de outra organização retorna nulo no contexto do tenant', async () => {
    const crossOrgAttempt = await tenantService.runWithTenant(orgAId, async (tx) => {
      return tx.coreUser.findFirst({
        where: {
          email: `gestor1-${runId}@beta.local`,
        },
      });
    });

    assert.equal(
      crossOrgAttempt,
      null,
      'Utilizador pertencente à Organização B deve ser inacessível dentro do contexto da Organização A',
    );
  });
});
