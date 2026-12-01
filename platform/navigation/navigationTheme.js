/**
 * @fileoverview React Navigation 7 dark/light theme adapter mapped to StrideAI tokens.
 */

import { DefaultTheme, DarkTheme } from '@react-navigation/native';

export function buildNavigationTheme(theme) {
  const base = theme.isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    dark: theme.isDark,
    colors: {
      ...base.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.textPrimary,
      border: theme.colors.border,
      notification: theme.colors.accent,
    },
  };
}

