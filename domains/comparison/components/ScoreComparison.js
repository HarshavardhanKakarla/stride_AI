/**
 * @fileoverview Overall score before/after comparison cards.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, Badge, useTheme } from '../../../platform/design';
import { getScoreColor } from '../../../engine/scoring/normalization';

export function ScoreComparison({ scoreA = 0, scoreB = 0 }) {
  const { spacing } = useTheme();
  const delta = scoreB - scoreA;

  return (
    <Card elevated>
      <View style={styles.row}>
        <View style={styles.col}>
          <Text variant="caption" color="secondary">RUN A</Text>
          <Text variant="metricValue" style={{ color: getScoreColor(scoreA) }}>{scoreA}</Text>
        </View>

        <Badge
          label={delta >= 0 ? `+${delta} PTS` : `${delta} PTS`}
          variant={delta > 0 ? 'positive' : delta < 0 ? 'warning' : 'neutral'}
        />

        <View style={[styles.col, { alignItems: 'flex-end' }]}>
          <Text variant="caption" color="secondary">RUN B</Text>
          <Text variant="metricValue" style={{ color: getScoreColor(scoreB) }}>{scoreB}</Text>
        </View>
      </View>
      <Text variant="caption" color="muted" align="center" style={{ marginTop: spacing.xs }}>
        Overall Biomechanics Score Delta
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  col: {
    minWidth: 70,
  },
});

export default ScoreComparison;

