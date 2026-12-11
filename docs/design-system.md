# Clique Design System (Material Design 3 / Material You)

## 1. Diretrizes Gerais

- Baseado nas especificações oficiais **Material Design 3** (`https://m3.material.io/components`).
- Cor principal azul (`#0B57D0`) com superfícies tonais (`#F8FAFD`, `#F0F4F9`, `#D3E3FD`) e contraste WCAG AA.
- Tipografia: `Plus Jakarta Sans` (títulos e navegação), `DM Sans` (corpo de texto) e `JetBrains Mono` com `tabular-nums` para dados numéricos e versões.
- Ícones vetoriais SVG de cor única via `lucide-react` e marca oficial em SVG (`BrandMark`).
- Respeito integral por `@media (prefers-reduced-motion: reduce)`.

## 2. Padrão Obrigatório de Botões no Topo das Páginas (`PageHeader`)

Todas as páginas utilizam o componente único `<PageHeader />` localizado em `packages/design-system/components/PageHeader.tsx`:

- **Botões principais à esquerda**: Formato horizontal Pill / Stadium (`rounded-full`, altura uniforme `h-11`), ícone SVG à esquerda e texto à direita, fundo pastel correspondente ao módulo (`MODULE_PASTEL_THEMES`), contraste elevado e sombra suave.
- **Botão de opções/filtros à direita**: Ícone único dentro de um círculo (`w-11 h-11 rounded-full`), alinhado à direita e verticalmente centrado.
- **Responsividade**: Em ecrãs pequenos, os botões de ação suportam scroll horizontal sem comprimir ou deslocar o botão circular da direita.

## 3. Inventário de Componentes Implementados

- `Button`, `Input`, `Select`, `Checkbox`, `Switch`, `Tooltip`, `Dialog` (+ `ConfirmDialog`), `Card`, `Badge` (+ `MetadataLine`), `Table`, `Tabs`, `Dropdown`, `Sidebar`, `PageHeader`, `Notification` (`AlertBanner` + `ToastStack`), `EmptyState`, `LoadingState`, `HelpButton`, `BrandMark`.
