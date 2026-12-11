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
│   ├── init/                  # Scripts automáticos de inicialização PostgreSQL (criação de clique_app)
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
├── package-lock.json          # Lockfile oficial (gestor de pacotes único: npm)
└── .env.example               # Modelo de variáveis de ambiente documentado
```

---

## Como Arrancar Localmente

> **Gestor de Pacotes Oficial**: O projeto utiliza exclusivamente **`npm`** com `package-lock.json` sincronizado (`npm ci` / `npm install`). Não utilize `bun`, `yarn` ou `pnpm`, nem adicione outros ficheiros de lockfile.

### 1. Instalar dependências
```bash
npm ci
```

### 2. Configurar variáveis de ambiente
Copie o ficheiro de exemplo para `.env`:
```bash
cp .env.example .env
```
> **Nota de Segurança**: As credenciais fornecidas em `.env.example` (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_APP_PASSWORD`, `SEED_PLATFORM_ADMIN_PASSWORD`) destinam-se **unicamente a desenvolvimento local e testes**. Nunca utilize estes valores em produção nem registe segredos reais no repositório.

#### Separação de Ligações (Regra Obrigatória)
> **REGRA ARQUITETURAL**: **A aplicação nunca se liga como superutilizador.**

- `DATABASE_URL`: Ligação usada em tempo de execução pela **API NestJS**, pelo **seed** e pelos **testes** — liga-se com o papel sem privilégios **`clique_app`** (`LOGIN`, `NOSUPERUSER`, `NOBYPASSRLS`).
- `DATABASE_URL_MIGRATE`: Ligação usada exclusivamente para **migrações DDL** (`prisma migrate dev` / `prisma migrate deploy`) — liga-se com o papel proprietário **`clique_user`**.
- `POSTGRES_APP_PASSWORD`: Palavra-passe de desenvolvimento atribuída ao papel `clique_app`.

### 3. Iniciar o PostgreSQL 16 e criar o papel `clique_app`
```bash
docker compose up -d
```
No primeiro arranque com volume vazio, o contentor PostgreSQL executa automaticamente `/docker-entrypoint-initdb.d/01-create-app-role.sh` (montado a partir de `./database/init/`), que cria o papel `clique_app` (`NOSUPERUSER`, `NOBYPASSRLS`), atribui permissões DML (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) e configura `ALTER DEFAULT PRIVILEGES` para todas as tabelas e sequências criadas pelas migrações futuras.

Verifique o estado de saúde do contentor:
```bash
docker compose ps
```

*(Caso o volume PostgreSQL já existisse antes desta alteração, execute `docker compose down -v && docker compose up -d` em desenvolvimento ou execute `./database/init/01-create-app-role.sh` contra a instância existente.)*

### 4. Aplicar migrações Prisma (como utilizador proprietário)
Os scripts `npm run prisma:migrate` e `npm run prisma:migrate:deploy` utilizam automaticamente `DATABASE_URL_MIGRATE` (`clique_user`) para aplicar o esquema e as políticas RLS no PostgreSQL:
```bash
npm run prisma:migrate:deploy
```
*(Para criar novas migrações em desenvolvimento, utilize `npm run prisma:migrate`.)*

### 5. Executar o seed de desenvolvimento (como `clique_app`)
Gera a organização de demonstração («Centro Demo — desenvolvimento») e o utilizador `platform_admin`:
```bash
npm run prisma:seed
```
*Nota: O seed liga-se via `DATABASE_URL` (`clique_app`), ativa temporariamente `SET app.bypass_rls = 'on'` apenas na sessão de aprovisionamento e faz `RESET app.bypass_rls` no fim. Requer `SEED_PLATFORM_ADMIN_PASSWORD` definida no `.env`. A palavra-passe é cifrada com Argon2id.*

### 6. Iniciar a API Backend (NestJS, como `clique_app`)
```bash
npm run start:api
```
A API estará acessível em `http://localhost:3001`. Pode verificar a ligação executando:
```bash
curl http://localhost:3001/health
```

### 7. Iniciar o Frontend Vite
```bash
npm run dev
```
O frontend estará acessível em `http://localhost:3000`.

---

## Comandos Principais

- `npm test` — Executa todos os testes automatizados da plataforma (validadores, motor do Core, ajuda CF, testes unitários de contexto tenant, teste de isolamento RLS + guarda `pg_roles` como `clique_app`, e teste E2E de `/health`).
- `npm run lint` — Executa a verificação estrita de tipos TypeScript tanto no Frontend como no Backend (`tsc --noEmit && tsc -p apps/api/tsconfig.json --noEmit`).
- `npm run build` — Compila o frontend SPA para produção (`dist/`).
- `npm run build:api` — Compila a aplicação NestJS (`apps/api/dist/`).
- `npm run prisma:migrate` — Executa `prisma migrate dev` com `DATABASE_URL_MIGRATE` (`clique_user`).
- `npm run prisma:migrate:deploy` — Executa `prisma migrate deploy` com `DATABASE_URL_MIGRATE` (`clique_user`).
- `npm run prisma:seed` — Executa o seed demonstrativo de desenvolvimento (`tsx --env-file-if-exists=.env database/seed.ts`).

---

## Row-Level Security (RLS) e Isolamento Multi-Tenant

### Como Funciona
1. As tabelas com partição por organização (`CoreUser`, `ModuleInstallation`, `AuditLog`) têm `ENABLE ROW LEVEL SECURITY` e `FORCE ROW LEVEL SECURITY` ativados na base de dados.
2. Cada consulta no backend deve ser executada através do ajudante `TenantContextService.runWithTenant(organizationId, callback)`.
3. O ajudante abre uma transação e define a variável de sessão local com `set_config('app.current_org', organizationId, true)`.
4. As políticas RLS do PostgreSQL filtram automaticamente todas as linhas com base em `organizationId = current_setting('app.current_org', true)`.
5. A aplicação liga-se exclusivamente como **`clique_app`** (`NOSUPERUSER`, `NOBYPASSRLS`), garantindo que as políticas RLS são aplicadas em todas as consultas. Um teste-guarda automático em `apps/api/test/tenant-isolation.integration.test.ts` valida `pg_roles` para `current_user` e falha se a ligação tiver `rolsuper = true` ou `rolbypassrls = true`.

### Regra de Ouro Arquitetural
- **A aplicação nunca se liga como superutilizador.**
- O `organizationId` **nunca** deve ser aceite diretamente de parâmetros não autenticados do cliente (tais como query strings ou corpo de pedidos HTTP manipuláveis). Deve ser resolvido exclusivamente através da sessão validada do utilizador ou de cabeçalhos/subdomínios autorizados pela camada de gateway.

### Limitações e Recomendações
- **Superutilizadores PostgreSQL**: No PostgreSQL, superutilizadores ou papéis com `BYPASSRLS` ignoram RLS por padrão mesmo com `FORCE ROW LEVEL SECURITY`. O papel `clique_user` é utilizado **apenas** para migrações DDL (`DATABASE_URL_MIGRATE`), nunca para o servidor de aplicação nem testes.
- **Pool de Conexões (PgBouncer / Prisma Pool)**: A definição do contexto tenant é executada com `is_local = true` dentro de transações atómicas para evitar fuga de contexto entre ligações partilhadas.
