/**
 * @fileoverview Frame-by-frame transport controls (Play/Pause, ±1 frame, ±5 frames).
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { IconButton, Text, useTheme } from '../../../platform/design';

export function FrameControls({
  isPlaying,
  currentFrame = 0,
  totalFrames = 0,
  onTogglePlay,
  onStepForward,
  onStepBackward,
}) {
  const { colors, spacing } = useTheme();

  return (
    <View style={[styles.container, { gap: spacing.xs }]}>
      <IconButton icon="-5" label="Back 5 frames" onPress={() => onStepBackward?.(5)} />
      <IconButton icon="-1" label="Back 1 frame" onPress={() => onStepBackward?.(1)} />
      <IconButton
        icon={
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={20}
            color={isPlaying ? colors.primary : colors.textPrimary}
          />
        }
        label={isPlaying ? 'Pause' : 'Play'}
        active={isPlaying}
        onPress={onTogglePlay}
        size={48}
      />
      <IconButton icon="+1" label="Forward 1 frame" onPress={() => onStepForward?.(1)} />
      <IconButton icon="+5" label="Forward 5 frames" onPress={() => onStepForward?.(5)} />

      <Text variant="caption" color="secondary" style={styles.counter}>
        {currentFrame + 1}/{Math.max(1, totalFrames)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counter: {
    marginLeft: 8,
    minWidth: 54,
    textAlign: 'right',
  },
});

export default FrameControls;
