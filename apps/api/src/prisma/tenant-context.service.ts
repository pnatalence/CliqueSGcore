import { Injectable, BadRequestException, Inject } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';

/**
 * Ajudante de contexto multi-tenant com Row-Level Security (RLS) no PostgreSQL.
 *
 * REGRA DE OURO (Documento Técnico Mestre v1.3):
 * O organizationId NUNCA deve vir diretamente de parâmetros do cliente (query/body não confiáveis).
 * Deve ser derivado exclusivamente da sessão autenticada ou do subdomínio/header validado pelo servidor.
 *
 * Funcionamento RLS:
 * Executa uma transação onde define LOCALMENTE (is_local = true):
 *   SELECT set_config('app.current_org', <organizationId>, true);
 * Desta forma, todas as consultas SQL dentro do callback só conseguem visualizar ou alterar
 * linhas onde organizationId coincide com o tenant definido.
 * Ao fechar a transação, a variável de sessão é limpa automaticamente.
 */
@Injectable()
export class TenantContextService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  /**
   * Executa uma operação dentro do contexto seguro de uma organização com RLS ativo.
   *
   * @param organizationId Identificador da organização (validado pelo servidor).
   * @param callback Função assíncrona que recebe o cliente de transação Prisma.
   */
  async runWithTenant<T>(
    organizationId: string,
    callback: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    const validOrgId = TenantContextService.validateTenantId(organizationId);

    return this.prisma.$transaction(async (tx) => {
      // Define a variável de sessão apenas para a transação corrente (is_local = true)
      await tx.$executeRaw`SELECT set_config('app.current_org', ${validOrgId}, true);`;
      return callback(tx);
    });
  }

  /**
   * Validador estático de organizationId para uso em guards, interceptors e testes.
   */
  static validateTenantId(organizationId: unknown): string {
    if (!organizationId || typeof organizationId !== 'string' || organizationId.trim() === '') {
      throw new BadRequestException(
        'Contexto de organização inválido: organizationId é obrigatório e não pode ser vazio.',
      );
    }
    return organizationId.trim();
  }
}
