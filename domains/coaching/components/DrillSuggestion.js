/**
 * @fileoverview Corrective exercise drill card with sets and reps.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, Badge, useTheme } from '../../../platform/design';

export function DrillSuggestion({ drill }) {
  const { spacing } = useTheme();
  if (!drill) return null;

  if (typeof drill === 'string') {
    return (
      <Card padding="sm" style={{ marginTop: spacing.sm }}>
        <Text variant="caption" color="accent" style={{ fontWeight: '700' }}>
          RECOMMENDED DRILL
        </Text>
        <Text variant="bodySmall" style={{ marginTop: 4 }}>
          {drill}
        </Text>
      </Card>
    );
  }

  return (
    <Card padding="md" style={styles.card}>
      <View style={styles.header}>
        <Text variant="h4">{drill.name}</Text>
        <Badge label={`${drill.sets} × ${drill.reps}`} variant="info" />
      </View>
      <Text variant="bodySmall" color="secondary" style={{ marginTop: spacing.xs }}>
        {drill.description}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default DrillSuggestion;

