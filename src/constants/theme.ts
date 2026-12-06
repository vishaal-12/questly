import { Platform } from 'react-native';

export interface QuestlyPalette {
  background: string;
  backgroundSecondary: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  border: string;
  borderSubtle: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  secondary: string;
  secondarySoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  gold: string;
  goldSoft: string;
  tabBar: string;
  tabBarBorder: string;
  gradientHero: readonly [string, string, string];
  gradientPrimary: readonly [string, string];
  gradientMilestone: readonly [string, string];
  gradientScrapbook: readonly [string, string];
  isDark: boolean;
}

export const DarkPalette: QuestlyPalette = {
  background: '#0B0C12',
  backgroundSecondary: '#11131C',
  surface: '#161925',
  surfaceElevated: '#1D2131',
  surfaceHighlight: '#252A3E',
  border: '#2A2F45',
  borderSubtle: '#1E2233',
  text: '#F8FAFC',
  textSecondary: '#A8B1C7',
  textMuted: '#6B748F',
  primary: '#8B5CF6',
  primarySoft: 'rgba(139, 92, 246, 0.16)',
  secondary: '#3B82F6',
  secondarySoft: 'rgba(59, 130, 246, 0.16)',
  success: '#10B981',
  successSoft: 'rgba(16, 185, 129, 0.16)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.16)',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.16)',
  gold: '#FBBF24',
  goldSoft: 'rgba(251, 191, 36, 0.16)',
  tabBar: 'rgba(17, 19, 28, 0.96)',
  tabBarBorder: '#23273A',
  gradientHero: ['#1B1636', '#141B33', '#11131C'],
  gradientPrimary: ['#8B5CF6', '#3B82F6'],
  gradientMilestone: ['#7C3AED', '#2563EB'],
  gradientScrapbook: ['#1A172B', '#121521'],
  isDark: true,
};

export const LightPalette: QuestlyPalette = {
  background: '#F4F6FB',
  backgroundSecondary: '#ECEFF7',
  surface: '#FFFFFF',
  surfaceElevated: '#F8FAFF',
  surfaceHighlight: '#EEF2FF',
  border: '#DCE1EE',
  borderSubtle: '#E9EDF6',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#7C3AED',
  primarySoft: 'rgba(124, 58, 237, 0.12)',
  secondary: '#2563EB',
  secondarySoft: 'rgba(37, 99, 235, 0.12)',
  success: '#059669',
  successSoft: 'rgba(5, 150, 105, 0.12)',
  warning: '#D97706',
  warningSoft: 'rgba(217, 119, 6, 0.12)',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.12)',
  gold: '#D97706',
  goldSoft: 'rgba(217, 119, 6, 0.12)',
  tabBar: 'rgba(255, 255, 255, 0.96)',
  tabBarBorder: '#DCE1EE',
  gradientHero: ['#EDE9FE', '#E0ECFF', '#F4F6FB'],
  gradientPrimary: ['#7C3AED', '#2563EB'],
  gradientMilestone: ['#7C3AED', '#3B82F6'],
  gradientScrapbook: ['#FAF5FF', '#EFF6FF'],
  isDark: false,
};

export const Colors = {
  light: {
    text: LightPalette.text,
    background: LightPalette.background,
    backgroundElement: LightPalette.surface,
    backgroundSelected: LightPalette.surfaceHighlight,
    textSecondary: LightPalette.textSecondary,
  },
  dark: {
    text: DarkPalette.text,
    background: DarkPalette.background,
    backgroundElement: DarkPalette.surface,
    backgroundSelected: DarkPalette.surfaceHighlight,
    textSecondary: DarkPalette.textSecondary,
  },
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    serif: 'Georgia, serif',
    rounded: 'ui-rounded, system-ui, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, monospace',
  },
});

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;
