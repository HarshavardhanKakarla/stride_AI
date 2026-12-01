/**
 * @fileoverview Per-angle score cards (Side, Front, Rear).
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from '../../../platform/design';
import { getScoreColor } from '../../../engine/scoring/normalization';

export function AngleScores({ sideView, frontView, rearView }) {
  const { spacing } = useTheme();
  const items = [
    { label: 'Side View', value: sideView },
    { label: 'Front View', value: frontView },
    { label: 'Rear View', value: rearView },
  ];

  return (
    <View style={[styles.row, { gap: spacing.sm }]}>
      {items.map((item) => (
        <Card key={item.label} style={styles.item} padding="md">
          <Text variant="caption" color="secondary">
            {item.label}
          </Text>
          <Text
            variant="h2"
            style={{
              marginTop: 4,
              color: item.value !== null && item.value !== undefined ? getScoreColor(item.value) : undefined,
            }}
          >
            {item.value !== null && item.value !== undefined ? item.value : '—'}
          </Text>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  item: {
    flex: 1,
    alignItems: 'center',
  },
});

export default AngleScores;

