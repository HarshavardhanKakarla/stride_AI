/**
 * @fileoverview Grid of biomechanical metric summary cards.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from '../../../platform/design';

export function MetricsOverview({ metrics = [] }) {
  const { spacing } = useTheme();

  if (!metrics.length) return null;

  return (
    <View style={[styles.grid, { gap: spacing.sm }]}>
      {metrics.map((m) => (
        <Card key={m.key} style={styles.item} padding="md">
          <Text variant="caption" color="secondary" numberOfLines={1}>
            {m.label}
          </Text>
          <Text variant="h2" style={{ marginTop: spacing.xs }}>
            {m.value !== null && m.value !== undefined ? `${m.value}${m.unit ? ` ${m.unit}` : ''}` : '—'}
          </Text>
          <Text variant="caption" color="muted" style={{ marginTop: 2 }}>
            Ideal: {m.ideal} {m.unit}
          </Text>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  item: {
    width: '48%',
  },
});

export default MetricsOverview;

