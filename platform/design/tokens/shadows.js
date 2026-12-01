/**
 * @fileoverview Cross-platform elevation shadow definitions.
 */

import { Platform } from 'react-native';

/**
 * Generates platform-compatible shadow styles.
 *
 * @param {string} shadowColor
 * @returns {Record<'none'|'sm'|'md'|'lg', object>}
 */
export function createShadows(shadowColor = '#000000') {
  return Object.freeze({
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: Platform.select({
      ios: {
        shadowColor,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
      default: {
        shadowColor,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 4,
      },
    }),
    md: Platform.select({
      ios: {
        shadowColor,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 12,
      },
      android: {
        elevation: 5,
      },
      default: {
        shadowColor,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 12,
      },
    }),
    lg: Platform.select({
      ios: {
        shadowColor,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.28,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
      default: {
        shadowColor,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.28,
        shadowRadius: 20,
      },
    }),
  });
}

export const shadows = createShadows('#000000');
