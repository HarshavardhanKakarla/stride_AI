/**
 * @fileoverview Hook for accessing the active StrideAI theme context.
 */

import { useContext } from 'react';
import { ThemeContext } from './ThemeProvider';
import { darkTheme } from './darkTheme';

/**
 * Returns the active theme context value (`theme`, `colors`, `typography`, `spacing`,
 * `radii`, `shadows`, `isDark`, `mode`, `setMode`, `toggleTheme`).
 * Falls back safely to `darkTheme` if invoked outside ThemeProvider (e.g. isolated unit tests).
 *
 * @returns {import('./ThemeProvider').ThemeContextValue}
 */
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (ctx) {
    return ctx;
  }

  return {
    theme: darkTheme,
    colors: darkTheme.colors,
    typography: darkTheme.typography,
    spacing: darkTheme.spacing,
    radii: darkTheme.radii,
    shadows: darkTheme.shadows,
    isDark: true,
    mode: 'dark',
    setMode: async () => {},
    toggleTheme: async () => {},
  };
}

export default useTheme;
