/**
 * @fileoverview ThemeProvider supporting system color-scheme auto-detection and user preference overrides.
 */

import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme } from './darkTheme';
import { lightTheme } from './lightTheme';
import { ThemePreference, userPreferences } from '../../preferences';

/**
 * @typedef {object} ThemeContextValue
 * @property {import('./darkTheme').StrideTheme} theme Active theme object
 * @property {import('./darkTheme').StrideTheme['colors']} colors Active color tokens
 * @property {import('./darkTheme').StrideTheme['typography']} typography Typography tokens
 * @property {import('./darkTheme').StrideTheme['spacing']} spacing Spacing tokens
 * @property {import('./darkTheme').StrideTheme['radii']} radii Radii tokens
 * @property {import('./darkTheme').StrideTheme['shadows']} shadows Elevation shadow tokens
 * @property {boolean} isDark Whether dark mode is currently active
 * @property {'system'|'dark'|'light'} mode User's selected theme preference
 * @property {(mode: 'system'|'dark'|'light') => Promise<void>} setMode Updates and persists theme preference
 * @property {() => Promise<void>} toggleTheme Toggles between dark and light mode
 */

/** @type {React.Context<ThemeContextValue|null>} */
export const ThemeContext = createContext(null);

/**
 * Provides active StrideAI theme tokens with automatic `useColorScheme` detection
 * and persistent user override support.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {'system'|'dark'|'light'} [props.initialMode] Optional initial theme override
 * @returns {React.ReactElement}
 */
export function ThemeProvider({ children, initialMode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState(initialMode || ThemePreference.SYSTEM);

  useEffect(() => {
    if (initialMode) return;
    let mounted = true;
    userPreferences.get().then((prefs) => {
      if (mounted && prefs?.theme) {
        setModeState(prefs.theme);
      }
    });
    return () => {
      mounted = false;
    };
  }, [initialMode]);

  const resolvedIsDark = useMemo(() => {
    if (mode === ThemePreference.DARK) return true;
    if (mode === ThemePreference.LIGHT) return false;
    // Default to dark telemetry aesthetic if OS color scheme is unavailable
    return systemScheme !== 'light';
  }, [mode, systemScheme]);

  const theme = resolvedIsDark ? darkTheme : lightTheme;

  const setMode = useCallback(async (nextMode) => {
    setModeState(nextMode);
    try {
      await userPreferences.update({ theme: nextMode });
    } catch {
      // Non-fatal if storage write fails transiently
    }
  }, []);

  const toggleTheme = useCallback(async () => {
    const next = resolvedIsDark ? ThemePreference.LIGHT : ThemePreference.DARK;
    await setMode(next);
  }, [resolvedIsDark, setMode]);

  const value = useMemo(
    () => ({
      theme,
      colors: theme.colors,
      typography: theme.typography,
      spacing: theme.spacing,
      radii: theme.radii,
      shadows: theme.shadows,
      isDark: theme.isDark,
      mode,
      setMode,
      toggleTheme,
    }),
    [theme, mode, setMode, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export default ThemeProvider;
