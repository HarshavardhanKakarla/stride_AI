/**
 * @fileoverview StrideAI color tokens — Strava/WHOOP-inspired athletic telemetry palette.
 */

export const palette = Object.freeze({
  // Brand & Telemetry Accents
  blue500: '#3B82F6',
  blue600: '#2563EB',
  blue400: '#60A5FA',
  blue950: '#172554',

  emerald500: '#10B981',
  emerald600: '#059669',
  emerald400: '#34D399',
  emerald950: '#022C22',

  amber500: '#F59E0B',
  amber400: '#FBBF24',
  amber950: '#451A03',

  red500: '#EF4444',
  red600: '#DC2626',
  red400: '#F87171',
  red950: '#450A0A',

  cyan500: '#06B6D4',
  violet500: '#8B5CF6',

  // Dark Neutrals (WHOOP/Strava dark surfaces)
  obsidian950: '#0A0A0F',
  obsidian900: '#111118',
  obsidian850: '#161622',
  obsidian800: '#1E1E2C',
  obsidian700: '#2A2A3D',
  obsidian600: '#3B3B52',

  // Light Neutrals
  slate50: '#F8FAFC',
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',
  slate300: '#CBD5E1',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  slate700: '#334155',
  slate800: '#1E293B',
  slate900: '#0F172A',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
});

/**
 * Semantic dark color tokens.
 */
export const darkColors = Object.freeze({
  background: palette.obsidian950,
  surface: palette.obsidian900,
  surfaceElevated: palette.obsidian850,
  surfaceSubtle: palette.obsidian800,
  border: palette.obsidian700,
  borderSubtle: palette.obsidian800,

  textPrimary: '#F9FAFB',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  textInverse: palette.obsidian950,

  primary: palette.blue500,
  primaryPressed: palette.blue600,
  primarySubtle: 'rgba(59, 130, 246, 0.16)',

  accent: palette.emerald500,
  accentPressed: palette.emerald600,
  accentSubtle: 'rgba(16, 185, 129, 0.16)',

  positive: palette.emerald500,
  positiveSubtle: 'rgba(16, 185, 129, 0.16)',
  warning: palette.amber500,
  warningSubtle: 'rgba(245, 158, 11, 0.16)',
  critical: palette.red500,
  criticalSubtle: 'rgba(239, 68, 68, 0.16)',
  info: palette.blue400,
  infoSubtle: 'rgba(96, 165, 250, 0.16)',

  skeletonJoint: palette.emerald400,
  skeletonBone: palette.blue400,
  skeletonAlert: palette.amber400,
  overlay: 'rgba(10, 10, 15, 0.78)',
  tabBar: palette.obsidian900,
  cardShadow: palette.black,
});

/**
 * Semantic light color tokens.
 */
export const lightColors = Object.freeze({
  background: palette.slate50,
  surface: palette.white,
  surfaceElevated: palette.white,
  surfaceSubtle: palette.slate100,
  border: palette.slate200,
  borderSubtle: palette.slate100,

  textPrimary: palette.slate900,
  textSecondary: palette.slate600,
  textMuted: palette.slate400,
  textInverse: palette.white,

  primary: palette.blue500,
  primaryPressed: palette.blue600,
  primarySubtle: 'rgba(59, 130, 246, 0.12)',

  accent: palette.emerald500,
  accentPressed: palette.emerald600,
  accentSubtle: 'rgba(16, 185, 129, 0.12)',

  positive: palette.emerald600,
  positiveSubtle: 'rgba(16, 185, 129, 0.12)',
  warning: palette.amber500,
  warningSubtle: 'rgba(245, 158, 11, 0.12)',
  critical: palette.red600,
  criticalSubtle: 'rgba(239, 68, 68, 0.12)',
  info: palette.blue600,
  infoSubtle: 'rgba(59, 130, 246, 0.12)',

  skeletonJoint: palette.emerald500,
  skeletonBone: palette.blue500,
  skeletonAlert: palette.amber500,
  overlay: 'rgba(15, 23, 42, 0.55)',
  tabBar: palette.white,
  cardShadow: palette.slate900,
});
