/**
 * @fileoverview Joint angle diff table comparing Run A vs Run B.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from '../../../platform/design';

export function AngleComparison({ metricsA = {}, metricsB = {} }) {
  const { spacing } = useTheme();
  const rows = [
    { label: 'Torso Lean', a: metricsA.posture?.torsoLean ?? 0, b: metricsB.posture?.torsoLean ?? 0, unit: '°' },
    { label: 'Knee Flexion', a: metricsA.gait?.kneeFlexion ?? 0, b: metricsB.gait?.kneeFlexion ?? 0, unit: '°' },
    { label: 'Knee Drive', a: metricsA.gait?.kneeDrive ?? 0, b: metricsB.gait?.kneeDrive ?? 0, unit: '°' },
    { label: 'Hip Extension', a: metricsA.gait?.hipExtension ?? 0, b: metricsB.gait?.hipExtension ?? 0, unit: '°' },
  ];

  return (
    <Card>
      <Text variant="h4" style={{ marginBottom: spacing.sm }}>
        Angle Comparison
      </Text>
      {rows.map((r) => {
        const diff = Math.round((r.b - r.a) * 10) / 10;
        return (
          <View key={r.label} style={styles.row}>
            <Text variant="bodySmall" style={{ flex: 1 }}>{r.label}</Text>
            <Text variant="bodySmall" color="secondary" style={styles.val}>{r.a}{r.unit}</Text>
            <Text variant="bodySmall" style={styles.val}>{r.b}{r.unit}</Text>
            <Text variant="caption" color={diff === 0 ? 'muted' : 'info'} style={styles.diff}>
              {diff > 0 ? `+${diff}` : diff}{r.unit}
            </Text>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  val: { width: 56, textAlign: 'right' },
  diff: { width: 56, textAlign: 'right', fontWeight: '700' },
});

export default AngleComparison;

