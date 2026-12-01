/**
 * @fileoverview Symmetry comparison bars for Run A vs Run B.
 */

import React from 'react';
import { View } from 'react-native';
import { Card, ProgressBar, Text, useTheme } from '../../../platform/design';

export function SymmetryComparison({ symmetryA = 0, symmetryB = 0 }) {
  const { colors, spacing } = useTheme();

  return (
    <Card>
      <Text variant="h4" style={{ marginBottom: spacing.sm }}>
        Symmetry Comparison
      </Text>
      <View style={{ gap: spacing.sm }}>
        <View>
          <Text variant="caption" color="secondary">Run A Symmetry: {symmetryA}%</Text>
          <ProgressBar progress={symmetryA} color={colors.primary} style={{ marginTop: 4 }} />
        </View>
        <View>
          <Text variant="caption" color="secondary">Run B Symmetry: {symmetryB}%</Text>
          <ProgressBar progress={symmetryB} color={colors.accent} style={{ marginTop: 4 }} />
        </View>
      </View>
    </Card>
  );
}

export default SymmetryComparison;

