# Contrato de Módulos (Module SDK)

## 1. Manifesto de Módulo (`ModuleManifest`)

Cada módulo registado no ecossistema Clique SG declara:

- `id`, `name`, `description`, `vendor`, `version`
- `category`: `'oficiais' | 'externos' | 'transversais' | 'especializados'`
- `status`: `'instalado' | 'disponivel' | 'desativado' | 'atualizacao_disponivel' | 'incompativel'`
- `licenseType`: `'core_incluido' | 'subscricao_mensal' | 'licenca_perpetua' | 'parceiro_externo'`
- `compatibility`: versão mínima/máxima do Core e modos de implantação suportados
- `dependencies`: lista de módulos exigidos e respetiva versão mínima
- `permissions`: âmbitos (`scope`) e níveis (`leitura`, `escrita`, `administracao`)
- `operations`: endpoints autorizados no gateway (`CoreServiceGateway`)
- `databaseAccessPolicy`: fixado em `'api_gateway_only'`

## 2. Regras de Ciclo de Vida

1. **Verificação de compatibilidade (`evaluateModuleCompatibility`)**: compara versão semântica do Core (`compareSemver`) e perfil de implantação.
2. **Proteção de dependências (`findActiveDependents`)**: impede desativar um módulo base enquanto existirem módulos ativos dependentes.
3. **Registo dinâmico na navegação**: módulos instalados e ativos surgem automaticamente na secção *Módulos instalados* da `Sidebar`.
