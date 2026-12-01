/**
 * @fileoverview Subscore breakdown bars (Posture, Stability, Symmetry, Foot Strike, Efficiency).
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, ProgressBar, Text, useTheme } from '../../../platform/design';
import { getScoreColor } from '../../../engine/scoring/normalization';

const CATEGORY_LABELS = [
  { key: 'posture', label: 'Posture' },
  { key: 'stability', label: 'Stability' },
  { key: 'symmetry', label: 'Symmetry' },
  { key: 'footStrike', label: 'Foot Strike' },
  { key: 'efficiency', label: 'Efficiency' },
];

export function SubscoreBreakdown({ categories = {} }) {
  const { spacing } = useTheme();

  return (
    <Card>
      <Text variant="h4" style={{ marginBottom: spacing.md }}>
        Biomechanics Subscores
      </Text>
      <View style={{ gap: spacing.md }}>
        {CATEGORY_LABELS.map(({ key, label }) => {
          const val = categories[key] ?? 0;
          const color = getScoreColor(val);
          return (
            <View key={key}>
              <View style={styles.labelRow}>
                <Text variant="bodySmall">{label}</Text>
                <Text variant="h4" style={{ color }}>
                  {val}
                </Text>
              </View>
              <ProgressBar progress={val} color={color} height={8} style={{ marginTop: 6 }} />
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default SubscoreBreakdown;

