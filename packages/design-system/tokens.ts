/**
 * Tokens oficiais do Clique Design System (Material Design 3 / Material You).
 * Centraliza paleta tonal azul, dimensões, raios, elevação, estados e temas pastel de módulo.
 */

export type ModuleAccentKey =
  | 'overview'
  | 'organizations'
  | 'users'
  | 'modules'
  | 'integrations'
  | 'audit'
  | 'settings'
  | 'how-to'
  | 'module-contract';

export interface ModulePastelTheme {
  bg: string;
  hoverBg: string;
  activeBg: string;
  text: string;
  border: string;
  iconBg: string;
}

/**
 * Tons pastel harmoniosos com contraste WCAG AA para os botões Stadium/Pill
 * obrigatórios no topo de cada página/módulo.
 */
export const MODULE_PASTEL_THEMES: Record<ModuleAccentKey, ModulePastelTheme> = {
  overview: {
    bg: 'bg-[#D3E3FD]',
    hoverBg: 'hover:bg-[#C2D7FA]',
    activeBg: 'active:bg-[#B1CCFA]',
    text: 'text-[#041E49]',
    border: 'border-[#B8D0FA]',
    iconBg: 'bg-[#E8F0FE]',
  },
  organizations: {
    bg: 'bg-[#DCE4FF]',
    hoverBg: 'hover:bg-[#CCD8FF]',
    activeBg: 'active:bg-[#BCCBFF]',
    text: 'text-[#162B66]',
    border: 'border-[#C5D1FA]',
    iconBg: 'bg-[#EDF1FF]',
  },
  users: {
    bg: 'bg-[#D0ECFA]',
    hoverBg: 'hover:bg-[#BEE3F7]',
    activeBg: 'active:bg-[#ACD9F4]',
    text: 'text-[#003549]',
    border: 'border-[#B6DFF5]',
    iconBg: 'bg-[#E6F6FD]',
  },
  modules: {
    bg: 'bg-[#D6E8FF]',
    hoverBg: 'hover:bg-[#C3DCFF]',
    activeBg: 'active:bg-[#B0D0FF]',
    text: 'text-[#052957]',
    border: 'border-[#BAD4FA]',
    iconBg: 'bg-[#EAF3FF]',
  },
  integrations: {
    bg: 'bg-[#DCE8F2]',
    hoverBg: 'hover:bg-[#CCDCEB]',
    activeBg: 'active:bg-[#BCCFE3]',
    text: 'text-[#132C42]',
    border: 'border-[#C2D5E6]',
    iconBg: 'bg-[#ECF3F8]',
  },
  audit: {
    bg: 'bg-[#E2E0FA]',
    hoverBg: 'hover:bg-[#D3D0F7]',
    activeBg: 'active:bg-[#C4C0F4]',
    text: 'text-[#231B59]',
    border: 'border-[#CBC8F5]',
    iconBg: 'bg-[#F0EFFC]',
  },
  settings: {
    bg: 'bg-[#E1E7EF]',
    hoverBg: 'hover:bg-[#D3DCE8]',
    activeBg: 'active:bg-[#C5D0DF]',
    text: 'text-[#1B2636]',
    border: 'border-[#CAD3E0]',
    iconBg: 'bg-[#EEF2F7]',
  },
  'how-to': {
    bg: 'bg-[#D7EAF8]',
    hoverBg: 'hover:bg-[#C3DFF4]',
    activeBg: 'active:bg-[#AFD4F0]',
    text: 'text-[#052C47]',
    border: 'border-[#B8D7EE]',
    iconBg: 'bg-[#EAF4FC]',
  },
  'module-contract': {
    bg: 'bg-[#D3E3FD]',
    hoverBg: 'hover:bg-[#C2D7FA]',
    activeBg: 'active:bg-[#B1CCFA]',
    text: 'text-[#041E49]',
    border: 'border-[#B8D0FA]',
    iconBg: 'bg-[#E8F0FE]',
  },
};

export const DESIGN_TOKENS = {
  colors: {
    primary: '#0B57D0',
    primaryHover: '#0842A0',
    primaryContainer: '#D3E3FD',
    onPrimaryContainer: '#041E49',
    surface: '#F8FAFD',
    surfaceCard: '#FFFFFF',
    surfaceSidebar: '#F0F4F9',
    outlineVariant: '#DDE3EA',
  },
  radii: {
    card: '20px',
    dialog: '28px',
    input: '12px',
    pill: '9999px',
  },
  motion: {
    fast: '150ms cubic-bezier(0.2, 0, 0, 1)',
    standard: '200ms cubic-bezier(0.16, 1, 0.3, 1)',
  },
} as const;
