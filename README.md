# Clique SG — Fundação da Plataforma Modular (PN Clique)

Fundação inicial do **Clique SG**, uma plataforma empresarial universal de gestão e integração de sistemas pertencente à **PN Clique**.

## Estrutura Implementada

```text
clique-sg/
├── core/                      # Estado puro do Core, seletores e dados de demonstração
│   ├── demo-data/seed.ts
│   └── state/coreReducer.ts
├── packages/
│   ├── design-system/         # Clique Design System (Material Design 3 / Azul)
│   ├── module-sdk/            # Compatibilidade, dependências e filtros de módulos
│   ├── types/                 # Contratos centrais e tipos do Core/SDK
│   └── validation/            # Validadores puros para organizações, utilizadores e definições
├── src/
│   ├── components/            # TopBar global
│   ├── pages/                 # Páginas do Core (Visão geral, Organizações, Utilizadores, Módulos, Integrações, Auditoria, Configurações)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── database/
│   └── schema.prisma          # Blueprint relacional PostgreSQL + Prisma
└── docs/                      # Documentação técnica da arquitetura, Design System e SDK
```

## Scripts Principais

- `npm run dev` — Inicia o servidor de desenvolvimento Vite na porta 3000.
- `npm run build` — Compila a aplicação para produção (`dist/`).
- `npm run lint` — Executa verificação de tipos TypeScript (`tsc --noEmit`).
- `npx --yes tsx --test packages/validation/validators.test.ts packages/module-sdk/compatibility.test.ts core/state/coreReducer.test.ts` — Executa os testes unitários da lógica pura.

## Documentação Adicional

- [Arquitetura Técnica](docs/architecture.md)
- [Clique Design System](docs/design-system.md)
- [Contrato Module SDK](docs/module-sdk.md)
- [Segurança e Limitações Atuais](docs/security-and-limitations.md)
