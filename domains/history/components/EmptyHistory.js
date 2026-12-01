/**
 * @fileoverview Empty history onboarding state with CTA to first capture.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, Button, useTheme } from '../../../platform/design';

export function EmptyHistory({ onStart }) {
  const { spacing } = useTheme();
  return (
    <Card style={styles.card}>
      <Text variant="h3" align="center">
        No Runs Recorded Yet
      </Text>
      <Text variant="bodySmall" color="secondary" align="center" style={{ marginTop: spacing.xs }}>
        Record a 10–60 second running clip to unlock AI biomechanics scores, interactive replay, and coaching drills.
      </Text>
      {onStart ? (
        <View style={{ marginTop: spacing.lg, width: '100%' }}>
          <Button title="Record First Run" variant="accent" onPress={onStart} fullWidth />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    marginTop: 24,
  },
});

export default EmptyHistory;

