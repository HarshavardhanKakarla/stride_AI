/**
 * @fileoverview Large circular overall score gauge card.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Gauge, Text, Badge, useTheme } from '../../../platform/design';
import { getScoreLabel, getScoreColor } from '../../../engine/scoring/normalization';

export function OverallScore({ score = 0, cameraAngle = 'side' }) {
  const { spacing } = useTheme();
  const label = getScoreLabel(score);
  const color = getScoreColor(score);

  return (
    <Card elevated style={styles.card}>
      <Badge label={`${cameraAngle.toUpperCase()} VIEW`} variant="info" />
      <View style={{ marginVertical: spacing.md }}>
        <Gauge score={score} size={156} strokeWidth={14} label={label.toUpperCase()} color={color} />
      </View>
      <Text variant="bodySmall" color="secondary" align="center">
        Overall Running Biomechanics Score
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
  },
});

export default OverallScore;

