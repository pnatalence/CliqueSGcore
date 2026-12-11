# Segurança e Limitações Documentadas (Fase 2.1 — Fundação de Dados Backend)

## 1. Princípios de Segurança Implementados

- **Isolamento Multi-Tenant via Row-Level Security (RLS)**:
  - As tabelas que armazenam dados de inquilinos (`CoreUser`, `ModuleInstallation`, `AuditLog`) têm `ENABLE ROW LEVEL SECURITY` e `FORCE ROW LEVEL SECURITY` aplicados via migração nativa PostgreSQL.
  - O acesso seguro aos dados é gerido pelo `TenantContextService`, definindo o contexto de sessão local (`set_config('app.current_org', <orgId>, true)`) dentro de transações dedicadas.
- **Armazenamento de Credenciais**:
  - Palavras-passe são armazenadas exclusivamente através de funções de derivação de chaves resistentes a hardware com **Argon2id** (`argon2.argon2id`).
  - A entidade `Session` guarda apenas o hash criptográfico do token (`tokenHash`), impedindo que tokens de sessão em texto claro fiquem expostos na base de dados.
- **Preparação para MFA e Auditoria**:
  - O modelo `CoreUser` já inclui os campos de preparação para autenticação multifatorial (`mfaEnabled`, `mfaSecret`).
  - O modelo `AuditLog` regista ator, ação, entidade, ID da entidade e metadados contextuais em JSONB.
- **Credenciais e Segredos**:
  - Nenhum segredo ou credencial real é mantido no repositório. O ficheiro `.env.example` documenta unicamente credenciais de desenvolvimento local claramente rotuladas.
  - O seed de desenvolvimento recusa-se a executar se a variável `SEED_PLATFORM_ADMIN_PASSWORD` não for explicitamente injetada.

## 2. Limitações Desta Entrega (Fase 2.1)

- **Endpoints de Negócio e Autenticação (Fase 2.2+)**:
  - Nesta entrega 2.1, a aplicação backend em `apps/api` disponibiliza unicamente `AppModule`, `PrismaModule` e `HealthModule` (`GET /health`).
  - Os endpoints de autenticação (login, emissão de tokens de sessão, refresh e logout) e a gestão CRUD de Organizações via API serão introduzidos nas próximas entregas.
- **Superutilizadores PostgreSQL em Ambientes Locais**:
  - Em ambientes de desenvolvimento com PostgreSQL, se a ligação for efetuada com privilégios de superutilizador, o motor do PostgreSQL ignora as políticas RLS. O papel da base de dados deve estar configurado com `NOSUPERUSER NOBYPASSRLS` para garantir a execução estrita do RLS.
- **Frontend SPA**:
  - O frontend permanece desacoplado operando com dados de demonstração em memória até que os endpoints de integração da API sejam disponibilizados.
