/**
 * @fileoverview Typography scale tokens for StrideAI.
 */

import { Platform } from 'react-native';

const fontFamilyRegular = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

const fontFamilyMono = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

/**
 * @typedef {object} TextStyleToken
 * @property {number} fontSize
 * @property {number} lineHeight
 * @property {'400'|'500'|'600'|'700'|'800'} fontWeight
 * @property {number} letterSpacing
 * @property {string} fontFamily
 */

/** @type {Record<string, TextStyleToken>} */
export const typography = Object.freeze({
  h1: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -0.6,
    fontFamily: fontFamilyRegular,
  },
  h2: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    letterSpacing: -0.4,
    fontFamily: fontFamilyRegular,
  },
  h3: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -0.2,
    fontFamily: fontFamilyRegular,
  },
  h4: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: -0.1,
    fontFamily: fontFamilyRegular,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    letterSpacing: 0,
    fontFamily: fontFamilyRegular,
  },
  bodySmall: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    letterSpacing: 0.1,
    fontFamily: fontFamilyRegular,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 0.2,
    fontFamily: fontFamilyRegular,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    fontFamily: fontFamilyRegular,
    textTransform: 'uppercase',
  },
  metricValue: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
    fontFamily: fontFamilyMono,
    fontVariant: ['tabular-nums'],
  },
});
