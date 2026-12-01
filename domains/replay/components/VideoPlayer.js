/**
 * @fileoverview Custom expo-av video player wrapper synced to frame index.
 */

import React, { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { Text, useTheme } from '../../../platform/design';

export const VideoPlayer = forwardRef(function VideoPlayer(
  { videoUri, fps = 30, onFrameUpdate, onLoad, style },
  ref
) {
  const { colors } = useTheme();

  if (!videoUri || videoUri === 'local://session') {
    return (
      <View style={[styles.placeholder, { backgroundColor: colors.surface }, style]}>
        <Text variant="caption" color="secondary">
          Telemetry Replay Canvas
        </Text>
      </View>
    );
  }

  return (
    <Video
      ref={ref}
      source={{ uri: videoUri }}
      style={[StyleSheet.absoluteFill, style]}
      resizeMode={ResizeMode.CONTAIN}
      shouldPlay={false}
      isLooping={false}
      progressUpdateIntervalMillis={Math.round(1000 / Math.max(1, fps))}
      onLoad={onLoad}
      onPlaybackStatusUpdate={(status) => {
        if (status?.isLoaded && onFrameUpdate && typeof status.positionMillis === 'number') {
          const frameIdx = Math.round((status.positionMillis / 1000) * fps);
          onFrameUpdate(frameIdx, status.isPlaying);
        }
      }}
    />
  );
});

const styles = StyleSheet.create({
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default VideoPlayer;

