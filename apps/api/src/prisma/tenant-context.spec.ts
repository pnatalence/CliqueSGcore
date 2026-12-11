import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BadRequestException } from '@nestjs/common';
import { TenantContextService } from './tenant-context.service';
import type { PrismaService } from './prisma.service';

describe('TenantContextService (Unit Tests)', () => {
  it('validateTenantId aceita e normaliza identificadores válidos', () => {
    assert.equal(TenantContextService.validateTenantId('org-123'), 'org-123');
    assert.equal(TenantContextService.validateTenantId('  org_centro_formacao  '), 'org_centro_formacao');
  });

  it('validateTenantId rejeita identificadores vazios, nulos ou apenas com espaços', () => {
    assert.throws(
      () => TenantContextService.validateTenantId(''),
      (err: Error) => err instanceof BadRequestException && err.message.includes('organizationId'),
    );
    assert.throws(
      () => TenantContextService.validateTenantId('   '),
      (err: Error) => err instanceof BadRequestException,
    );
    assert.throws(
      () => TenantContextService.validateTenantId(null),
      (err: Error) => err instanceof BadRequestException,
    );
    assert.throws(
      () => TenantContextService.validateTenantId(undefined),
      (err: Error) => err instanceof BadRequestException,
    );
  });

  it('runWithTenant define o parâmetro de sessão local e executa a operação dentro da transação', async () => {
    const executedRawQueries: string[] = [];
    const mockTx = {
      $executeRaw: async (strings: TemplateStringsArray, ...values: unknown[]) => {
        executedRawQueries.push(`${strings.join('?')}:${values.join(',')}`);
        return 1;
      },
    };

    const mockPrisma = {
      $transaction: async (fn: (tx: unknown) => Promise<unknown>) => fn(mockTx),
    } as unknown as PrismaService;

    const service = new TenantContextService(mockPrisma);

    const result = await service.runWithTenant('org_empresa_a', async (tx) => {
      assert.equal(tx, mockTx);
      return 'dados_isolados_org_a';
    });

    assert.equal(result, 'dados_isolados_org_a');
    assert.equal(executedRawQueries.length, 1);
    assert.ok(executedRawQueries[0].includes('app.current_org'));
    assert.ok(executedRawQueries[0].includes('org_empresa_a'));
  });

  it('runWithTenant propaga exceções geradas pelo callback sem silenciar erros', async () => {
    const mockTx = {
      $executeRaw: async () => 1,
    };
    const mockPrisma = {
      $transaction: async (fn: (tx: unknown) => Promise<unknown>) => fn(mockTx),
    } as unknown as PrismaService;

    const service = new TenantContextService(mockPrisma);

    await assert.rejects(
      async () => {
        await service.runWithTenant('org_empresa_a', async () => {
          throw new Error('Erro interno simulado no repositório');
        });
      },
      { message: 'Erro interno simulado no repositório' },
    );
  });
});
