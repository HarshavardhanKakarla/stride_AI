/**
 * @fileoverview Victory Native XL trend chart wrapper with graceful fallback.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CartesianChart, Line } from 'victory-native';
import { Card, Text, useTheme } from '../../../platform/design';

export function TrendChart({ title, data = [], color, unit = '' }) {
  const { colors, spacing } = useTheme();
  const activeColor = color || colors.primary;

  return (
    <Card>
      <Text variant="h4" style={{ marginBottom: spacing.sm }}>
        {title}
      </Text>

      {data.length < 2 ? (
        <View style={styles.empty}>
          <Text variant="bodySmall" color="muted">
            Record at least 2 runs to visualize {title.toLowerCase()}.
          </Text>
        </View>
      ) : (
        <View style={styles.chartBox}>
          <CartesianChart data={data} xKey="x" yKeys={['y']}>
            {({ points }) => (
              <Line points={points.y} color={activeColor} strokeWidth={3} />
            )}
          </CartesianChart>
          <Text variant="caption" color="secondary" style={{ marginTop: spacing.xs }}>
            Latest: {data[data.length - 1].y}{unit}
          </Text>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  empty: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartBox: {
    height: 180,
    width: '100%',
  },
});

export default TrendChart;

