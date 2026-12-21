export const COLORS = {
  skyBlue: '#38BDF8',
  skyBlueDark: '#0284C7',
  yellow: '#FACC15',
  yellowDark: '#CA8A04',
  purple: '#A855F7',
  purpleDark: '#7E22CE',
  pink: '#F472B6',
  pinkDark: '#DB2777',
  green: '#4ADE80',
  greenDark: '#16A34A',
  orange: '#FB923C',
  orangeDark: '#EA580C',

  background: '#F0F9FF',
  surface: '#FFFFFF',
  surfaceSoft: '#FFFBEB',
  textPrimary: '#1E293B',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',

  success: '#22C55E',
  danger: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
} as const;

export const GRADIENTS = {
  hero: ['#38BDF8', '#A855F7'] as const,
  sunny: ['#FACC15', '#FB923C'] as const,
  berry: ['#F472B6', '#A855F7'] as const,
  forest: ['#4ADE80', '#06B6D4'] as const,
};

export const SPACING = {
  xs: 6,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const RADIUS = {
  sm: 12,
  md: 18,
  lg: 26,
  pill: 999,
} as const;

export const SHADOW = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  button: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;
