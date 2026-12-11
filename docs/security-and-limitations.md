# Segurança e Limitações Documentadas (Fase 1)

## 1. Princípios Aplicados Desde a Fundação

- Nenhum segredo, chave de API ou credencial é guardado ou exposto no frontend.
- Não existe simulação falsa de login, palavras-passe nem tokens de autenticação fictícios.
- Não existem endpoints administrativos desprotegidos no servidor.
- Todos os formulários executam validação estruturada (`packages/validation`) e exigem confirmação explícita antes de alterar o estado.
- Módulos externos não executam código arbitrário nem possuem acesso direto à base de dados.

## 2. Limitações do Ambiente Atual

- **Base de dados PostgreSQL / Prisma**: O servidor PostgreSQL e o utilitário Prisma CLI não se encontram disponíveis neste contentor. Foi criado o esquema conceptual em `database/schema.prisma`, enquanto a aplicação opera com dados de demonstração em memória claramente identificados como tal.
- **Backend HTTP (`apps/api`)**: Nesta primeira etapa não foi iniciado um servidor administrativo sem autenticação para evitar endpoints desprotegidos. A implementação da camada API ocorrerá em conjunto com o sistema real de autenticação e isolamento multi-organização.
- **Execução e instalação real de módulos**: O catálogo de módulos e a respetiva ativação/desativação operam sobre registos demonstrativos do manifesto SDK, sem descarga nem execução dinâmica de pacotes externos.
