/**
 * @fileoverview Visual gait phase timeline showing detected foot contacts, toe-offs, and key events.
 */

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, Text, Badge, useTheme } from '../../../platform/design';

export function GaitPhaseTimeline({ events = [], onSelectEvent }) {
  const { spacing } = useTheme();

  if (!events.length) return null;

  return (
    <Card padding="md">
      <Text variant="h4" style={{ marginBottom: spacing.sm }}>
        Gait Event Timeline ({events.length} events)
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.row}>
          {events.slice(0, 16).map((evt, idx) => (
            <Card
              key={`${evt.type}-${evt.frameIndex}-${idx}`}
              padding="sm"
              onPress={onSelectEvent ? () => onSelectEvent(evt) : undefined}
              style={styles.pill}
            >
              <Badge
                label={evt.label || evt.type}
                variant={evt.type?.includes('overstride') || evt.type?.includes('stability') ? 'warning' : 'info'}
              />
              <Text variant="caption" color="secondary" style={{ marginTop: 4 }}>
                Frame {evt.frameIndex} • {Math.round(evt.timestampMs)}ms
              </Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    minWidth: 130,
  },
});

export default GaitPhaseTimeline;

