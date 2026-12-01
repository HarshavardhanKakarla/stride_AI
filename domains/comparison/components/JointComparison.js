/**
 * @fileoverview Joint-level comparison summary between two runs.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from '../../../platform/design';

export function JointComparison({ metricsA = {}, metricsB = {} }) {
  const { spacing } = useTheme();
  const items = [
    { label: 'Cadence', a: `${metricsA.gait?.cadence ?? 0} spm`, b: `${metricsB.gait?.cadence ?? 0} spm` },
    { label: 'Vert. Osc.', a: `${metricsA.gait?.verticalOscillation ?? 0} cm`, b: `${metricsB.gait?.verticalOscillation ?? 0} cm` },
    { label: 'GCT', a: `${metricsA.gait?.groundContactTime ?? 0} ms`, b: `${metricsB.gait?.groundContactTime ?? 0} ms` },
  ];

  return (
    <Card>
      <Text variant="h4" style={{ marginBottom: spacing.sm }}>
        Gait & Joint Mechanics
      </Text>
      {items.map((item) => (
        <View key={item.label} style={styles.row}>
          <Text variant="bodySmall" style={{ flex: 1 }}>{item.label}</Text>
          <Text variant="bodySmall" color="secondary" style={styles.col}>{item.a}</Text>
          <Text variant="bodySmall" style={styles.col}>{item.b}</Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingVertical: 6,
  },
  col: {
    width: 82,
    textAlign: 'right',
  },
});

export default JointComparison;

