# Arquitetura Técnica do Clique SG (Fase 1 — Fundação)

## 1. Visão Geral

O **Clique SG** (PN Clique) é uma plataforma empresarial modular composta por:

1. **Core Central (`core/`)**: Gestão de organizações, diretório de utilizadores, registo de módulos, configurações globais e auditoria.
2. **Clique Design System (`packages/design-system/`)**: Biblioteca oficial baseada em **Material Design 3 (Material You)** com paleta tonal azul, garantindo identidade visual única entre o Core e todos os módulos oficiais.
3. **Contratos & SDK (`packages/types/`, `packages/module-sdk/`, `packages/validation/`)**: Interfaces tipadas, validadores puros e verificadores de compatibilidade/dependências.
4. **Aplicação Web (`src/`)**: Interface principal SPA em React 19 + TypeScript + Tailwind CSS v4.

## 2. Independência do Core e Isolamento de Módulos

- O Core não contém lógica de negócio específica de centros de formação, hospitais, faturação ou recursos humanos.
- Módulos futuros (oficiais ou externos) declaram um `ModuleManifest` com versão, compatibilidade (`minCoreVersion`, `supportedModes`), dependências, permissões e operações de API autorizadas.
- **Regra arquitetural obrigatória**: Nenhum módulo pode aceder diretamente à base de dados do Core (`databaseAccessPolicy: 'api_gateway_only'`). Toda a interação ocorre através do contrato `CoreServiceGateway`.

## 3. Preparação para Cloud, Offline LAN e Offline Individual

A modelação de `Organization` e `CoreSettings` inclui explicitamente o perfil `DeploymentProfile` (`cloud`, `offline_lan`, `offline_individual`), evitando acoplamento obrigatório a serviços proprietários de nuvem (como Firebase ou Google AI Studio). O projeto pode ser exportado e executado localmente com Node.js padrão.

## 4. Preparação para Inteligência Artificial

Todos os formulários e páginas principais expõem metadados de ajuda contextual (`ContextualHelpEntry` e `fieldExplanation`). Esta camada serve como base estruturada para ligar um assistente de IA numa etapa futura, sem realizar chamadas a LLMs nesta fundação.
