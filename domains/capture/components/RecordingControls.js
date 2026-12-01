/**
 * @fileoverview Pulsing recording button, elapsed timer, and stop control.
 */

import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Text, useTheme } from '../../../platform/design';

function formatTimer(ms) {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function RecordingControls({
  isRecording,
  elapsedMs = 0,
  maxDurationMs = 60000,
  onStart,
  onStop,
  disabled = false,
}) {
  const { colors, radii, spacing } = useTheme();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isRecording) {
      pulse.value = withRepeat(withTiming(1.16, { duration: 600 }), -1, true);
    } else {
      pulse.value = withTiming(1, { duration: 200 });
    }
  }, [isRecording, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View style={[styles.container, { paddingBottom: spacing.xl }]}>
      <View style={[styles.timerPill, { backgroundColor: colors.overlay, borderRadius: radii.full }]}>
        <View
          style={[
            styles.dot,
            { backgroundColor: isRecording ? colors.critical : colors.textMuted },
          ]}
        />
        <Text variant="bodySmall" style={{ color: '#FFFFFF', fontWeight: '700' }}>
          {formatTimer(elapsedMs)} / {formatTimer(maxDurationMs)}
        </Text>
      </View>

      <Pressable
        disabled={disabled}
        onPress={isRecording ? onStop : onStart}
        accessibilityRole="button"
        accessibilityLabel={isRecording ? 'Stop Recording' : 'Start Recording'}
        style={[styles.outerRing, { borderColor: '#FFFFFF', opacity: disabled ? 0.5 : 1 }]}
      >
        <Animated.View
          style={[
            isRecording ? styles.stopSquare : styles.recordCircle,
            { backgroundColor: colors.critical },
            pulseStyle,
          ]}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  outerRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  stopSquare: {
    width: 28,
    height: 28,
    borderRadius: 6,
  },
});

export default RecordingControls;

