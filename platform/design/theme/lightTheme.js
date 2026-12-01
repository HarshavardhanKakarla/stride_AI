/**
 * @fileoverview Complete light theme definition for StrideAI.
 */

import { lightColors } from '../tokens/colors';
import { typography } from '../tokens/typography';
import { spacing } from '../tokens/spacing';
import { radii } from '../tokens/radii';
import { createShadows } from '../tokens/shadows';

/** @type {import('./darkTheme').StrideTheme} */
export const lightTheme = Object.freeze({
  name: 'light',
  isDark: false,
  colors: lightColors,
  typography,
  spacing,
  radii,
  shadows: createShadows(lightColors.cardShadow),
});
