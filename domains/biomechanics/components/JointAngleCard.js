/**
 * @fileoverview Individual joint angle card with ideal range bar.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, Badge, ProgressBar, useTheme } from '../../../platform/design';

export function JointAngleCard({ label, value, idealMin, idealMax, unit = '°' }) {
  const { colors, spacing } = useTheme();
  const inRange = value >= idealMin && value <= idealMax;
  const pct = Math.max(0, Math.min(1, value / Math.max(1, idealMax * 1.4)));

  return (
    <Card padding="md">
      <View style={styles.row}>
        <Text variant="h4">{label}</Text>
        <Badge label={inRange ? 'OPTIMAL' : 'REVIEW'} variant={inRange ? 'positive' : 'warning'} />
      </View>

      <View style={[styles.row, { marginTop: spacing.sm, marginBottom: spacing.xs }]}>
        <Text variant="metricValue" style={{ fontSize: 24 }}>
          {value}{unit}
        </Text>
        <Text variant="caption" color="secondary">
          Recommended: {idealMin}{unit}–{idealMax}{unit}
        </Text>
      </View>

      <ProgressBar progress={pct} color={inRange ? colors.positive : colors.warning} height={6} />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default JointAngleCard;

