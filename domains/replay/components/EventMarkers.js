/**
 * @fileoverview Color-coded gait event markers positioned along the replay timeline.
 */

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GaitEventType } from '../../../contracts/GaitEventContract';

const EVENT_COLORS = {
  [GaitEventType.LEFT_FOOT_CONTACT]: '#3B82F6',
  [GaitEventType.RIGHT_FOOT_CONTACT]: '#EF4444',
  [GaitEventType.TOE_OFF]: '#F59E0B',
  [GaitEventType.MAX_KNEE_DRIVE]: '#10B981',
  [GaitEventType.MAX_HIP_EXTENSION]: '#8B5CF6',
  [GaitEventType.OVERSTRIDE_EVENT]: '#F97316',
  [GaitEventType.STABILITY_LOSS]: '#DC2626',
  [GaitEventType.PEAK_VERTICAL_OSCILLATION]: '#6366F1',
};

export function EventMarkers({ events = [], totalFrames = 1, onSelectEvent }) {
  const denom = Math.max(1, totalFrames - 1);

  return (
    <View style={styles.container}>
      {events.map((evt, idx) => {
        const leftPct = Math.max(0, Math.min(100, ((evt.frameIndex || 0) / denom) * 100));
        const color = EVENT_COLORS[evt.type] || '#3B82F6';
        return (
          <Pressable
            key={`${evt.type}-${evt.frameIndex}-${idx}`}
            onPress={() => onSelectEvent?.(evt)}
            style={[styles.marker, { left: `${leftPct}%`, backgroundColor: color }]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 16,
    width: '100%',
    position: 'relative',
    marginBottom: 4,
  },
  marker: {
    position: 'absolute',
    width: 8,
    height: 12,
    borderRadius: 3,
    marginLeft: -4,
  },
});

export default EventMarkers;

