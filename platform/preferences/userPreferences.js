/**
 * @fileoverview Persistent user preferences backed by AsyncStorage.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraAngle, RunSurface } from '../../contracts/RunContract';

const PREFERENCES_STORAGE_KEY = '@strideai/user_preferences_v1';

/**
 * Theme mode preference.
 * @readonly
 * @enum {string}
 */
export const ThemePreference = Object.freeze({
  SYSTEM: 'system',
  DARK: 'dark',
  LIGHT: 'light',
});

/**
 * Measurement unit system.
 * @readonly
 * @enum {string}
 */
export const UnitSystem = Object.freeze({
  METRIC: 'metric',
  IMPERIAL: 'imperial',
});

/**
 * @typedef {object} UserPreferences
 * @property {ThemePreference} theme Selected theme mode
 * @property {UnitSystem} units Preferred measurement units
 * @property {boolean} hasCompletedOnboarding Whether initial onboarding flow was finished
 * @property {string} defaultCameraAngle Default capture angle
 * @property {string} defaultSurface Default running surface
 * @property {number} targetFps Preferred recording FPS (30, 60, or 120)
 * @property {boolean} showSkeletonOverlay Whether skeleton overlay is shown by default in replay
 * @property {boolean} hapticFeedbackEnabled Whether tactile haptics are enabled
 * @property {number|null} runnerHeightCm Optional calibrated runner height in cm
 */

/** @type {UserPreferences} */
export const DEFAULT_PREFERENCES = Object.freeze({
  theme: ThemePreference.SYSTEM,
  units: UnitSystem.METRIC,
  hasCompletedOnboarding: false,
  defaultCameraAngle: CameraAngle.SIDE,
  defaultSurface: RunSurface.TREADMILL,
  targetFps: 60,
  showSkeletonOverlay: true,
  hapticFeedbackEnabled: true,
  runnerHeightCm: null,
});

/**
 * Loads user preferences from AsyncStorage merged with defaults.
 *
 * @returns {Promise<UserPreferences>}
 */
export async function getPreferences() {
  try {
    const raw = await AsyncStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PREFERENCES };
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PREFERENCES,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

/**
 * Persists partial updates to user preferences and returns the full updated object.
 *
 * @param {Partial<UserPreferences>} updates
 * @returns {Promise<UserPreferences>}
 */
export async function updatePreferences(updates) {
  const current = await getPreferences();
  const next = {
    ...current,
    ...(updates && typeof updates === 'object' ? updates : {}),
  };

  await AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(next));
  return next;
}

/**
 * Resets all user preferences back to factory defaults.
 *
 * @returns {Promise<UserPreferences>}
 */
export async function resetPreferences() {
  const defaults = { ...DEFAULT_PREFERENCES };
  await AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(defaults));
  return defaults;
}

export const userPreferences = {
  get: getPreferences,
  update: updatePreferences,
  reset: resetPreferences,
  defaults: DEFAULT_PREFERENCES,
};
