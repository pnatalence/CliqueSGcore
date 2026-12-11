# Clique SG — Plataforma Modular de Gestão (PN Clique)

Fundação empresarial modular do **Clique SG**, uma plataforma universal de gestão e integração de sistemas pertencente à **PN Clique**.

---

## Estrutura do Repositório

```text
clique-sg/
├── apps/
│   └── api/                   # Aplicação Backend NestJS (Fase 2.1 — Fundação de Dados)
│       ├── src/
│       │   ├── health/        # HealthModule com endpoint GET /health
│       │   ├── prisma/        # PrismaModule & TenantContextService (RLS Multi-Tenant)
│       │   ├── app.module.ts
│       │   └── main.ts
│       └── test/              # Testes de integração RLS e testes E2E
├── core/                      # Estado puro do Core, seletores e dados demonstrativos
├── database/
│   ├── migrations/            # Migrações geradas pelo Prisma com políticas RLS nativas
│   ├── schema.prisma          # Esquema relacional PostgreSQL (Entidades Core, Índices e RLS)
│   └── seed.ts                # Seed demonstrativo para desenvolvimento local (Argon2id)
├── docs/                      # Documentação técnica e de referência
├── packages/
│   ├── design-system/         # Clique Design System (Material Design 3 / Azul)
│   ├── module-sdk/            # Compatibilidade, dependências e filtros de módulos
│   ├── types/                 # Contratos centrais e tipos do Core/SDK
│   └── validation/            # Validadores puros para entidades e definições
├── src/                       # Frontend SPA React 19 + Tailwind CSS v4 (Porta 3000)
├── docker-compose.yml         # Serviço PostgreSQL 16 local para desenvolvimento
└── .env.example               # Modelo de variáveis de ambiente documentado
```

---

## Como Arrancar Localmente

### 1. Configurar variáveis de ambiente
Copie o ficheiro de exemplo para `.env`:
```bash
cp .env.example .env
```
> **Nota de Segurança**: As credenciais fornecidas em `.env.example` são reservadas exclusivamente para desenvolvimento local e testes. Nunca utilize estes valores em ambientes de produção.

### 2. Iniciar a base de dados PostgreSQL 16 via Docker
```bash
docker compose up -d
```
Verifique o estado de saúde do contentor:
```bash
docker compose ps
```

### 3. Aplicar migrações Prisma
Aplica a estrutura relacional e as políticas RLS no PostgreSQL:
```bash
npm run prisma:migrate
```

### 4. Executar o seed de desenvolvimento
Gera a organização de demonstração («Centro Demo — desenvolvimento») e o utilizador `platform_admin`:
```bash
npm run prisma:seed
```
*Aviso: O seed requer a variável `SEED_PLATFORM_ADMIN_PASSWORD` definida no `.env`. A palavra-passe é cifrada com Argon2id.*

### 5. Iniciar a API Backend (NestJS)
```bash
npm run start:api
```
A API estará acessível em `http://localhost:3001`. Pode verificar a ligação executando:
```bash
curl http://localhost:3001/health
```

### 6. Iniciar o Frontend Vite
```bash
npm run dev
```
O frontend estará acessível em `http://localhost:3000`.

---

## Comandos Principais

- `npm test` — Executa todos os testes automatizados da plataforma (validadores, motor do Core, ajuda CF, testes unitários de contexto tenant, teste de isolamento RLS e teste E2E de `/health`).
- `npm run lint` — Executa a verificação estrita de tipos TypeScript tanto no Frontend como no Backend (`tsc --noEmit && tsc -p apps/api/tsconfig.json --noEmit`).
- `npm run build` — Compila o frontend SPA para produção (`dist/`).
- `npm run build:api` — Compila a aplicação NestJS (`apps/api/dist/`).
- `npm run prisma:migrate` — Executa as migrações Prisma contra o PostgreSQL.
- `npm run prisma:seed` — Executa o seed demonstrativo de desenvolvimento.

---

## Row-Level Security (RLS) e Isolamento Multi-Tenant

### Como Funciona
1. As tabelas com partição por organização (`CoreUser`, `ModuleInstallation`, `AuditLog`) têm `ENABLE ROW LEVEL SECURITY` e `FORCE ROW LEVEL SECURITY` ativados na base de dados.
2. Cada consulta no backend deve ser executada através do ajudante `TenantContextService.runWithTenant(organizationId, callback)`.
3. O ajudante abre uma transação e define a variável de sessão local com `set_config('app.current_org', organizationId, true)`.
4. As políticas RLS do PostgreSQL filtram automaticamente todas as linhas com base em `organizationId = current_setting('app.current_org', true)`.

### Regra de Ouro Arquitetural
O `organizationId` **nunca** deve ser aceite diretamente de parâmetros não autenticados do cliente (tais como query strings ou corpo de pedidos HTTP manipuláveis). Deve ser resolvido exclusivamente através da sessão validada do utilizador ou de cabeçalhos/subdomínios autorizados pela camada de gateway.

### Limitações e Recomendações
- **Superutilizadores PostgreSQL**: No PostgreSQL, superutilizadores ignoram RLS por padrão. Em produção, a aplicação deve ligar-se sempre com um utilizador da base de dados sem privilégios de superutilizador (`NOSUPERUSER NOBYPASSRLS`), garantindo a eficácia do `FORCE ROW LEVEL SECURITY`.
- **Pool de Conexões (PgBouncer / Prisma Pool)**: A definição do contexto tenant é executada com `is_local = true` dentro de transações atómicas para evitar fuga de contexto entre ligações partilhadas.
