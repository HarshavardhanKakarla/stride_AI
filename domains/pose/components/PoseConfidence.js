/**
 * @fileoverview Pose confidence HUD badge and meter.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, Badge, useTheme } from '../../../platform/design';

export function PoseConfidence({ confidence = 0, fullBodyDetected = false }) {
  const { colors, radii, spacing } = useTheme();
  const pct = Math.round(confidence * 100);
  const variant = pct >= 75 ? 'positive' : pct >= 55 ? 'warning' : 'critical';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.overlay,
          borderRadius: radii.md,
          padding: spacing.sm,
        },
      ]}
    >
      <Badge
        label={fullBodyDetected ? `FULL BODY • ${pct}%` : `PARTIAL • ${pct}%`}
        variant={fullBodyDetected ? variant : 'warning'}
      />
      <Text variant="caption" color="secondary" style={styles.subtext}>
        Pose Confidence
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
  },
  subtext: {
    marginTop: 4,
  },
});

export default PoseConfidence;

