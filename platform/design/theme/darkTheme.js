/**
 * @fileoverview Complete dark theme definition for StrideAI.
 */

import { darkColors } from '../tokens/colors';
import { typography } from '../tokens/typography';
import { spacing } from '../tokens/spacing';
import { radii } from '../tokens/radii';
import { createShadows } from '../tokens/shadows';

/**
 * @typedef {object} StrideTheme
 * @property {'dark'|'light'} name
 * @property {boolean} isDark
 * @property {typeof darkColors} colors
 * @property {typeof typography} typography
 * @property {typeof spacing} spacing
 * @property {typeof radii} radii
 * @property {ReturnType<typeof createShadows>} shadows
 */

/** @type {StrideTheme} */
export const darkTheme = Object.freeze({
  name: 'dark',
  isDark: true,
  colors: darkColors,
  typography,
  spacing,
  radii,
  shadows: createShadows(darkColors.cardShadow),
});
