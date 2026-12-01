/**
 * @fileoverview Status Badge primitive for severity and telemetry indicators.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

/**
 * @param {object} props
 * @param {string} props.label
 * @param {'positive'|'warning'|'critical'|'info'|'neutral'} [props.variant='info']
 * @param {import('react-native').ViewStyle} [props.style]
 */
export function Badge({ label, variant = 'info', style, testID }) {
  const { colors, radii, spacing } = useTheme();

  const paletteMap = {
    positive: { bg: colors.positiveSubtle, text: colors.positive },
    warning: { bg: colors.warningSubtle, text: colors.warning },
    critical: { bg: colors.criticalSubtle, text: colors.critical },
    info: { bg: colors.infoSubtle, text: colors.info },
    neutral: { bg: colors.surfaceSubtle, text: colors.textSecondary },
  };

  const resolved = paletteMap[variant] || paletteMap.info;

  return (
    <View
      testID={testID}
      style={[
        styles.base,
        {
          backgroundColor: resolved.bg,
          borderRadius: radii.full,
          paddingHorizontal: spacing.sm + 2,
          paddingVertical: spacing.xs,
        },
        style,
      ]}
    >
      <Text variant="label" style={{ color: resolved.text }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Badge;

