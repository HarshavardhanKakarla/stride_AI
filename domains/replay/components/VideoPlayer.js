/**
 * @fileoverview Custom expo-video player wrapper synced to frame index.
 */

import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import { StyleSheet, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { Text, useTheme } from '../../../platform/design';

function ActiveVideoPlayer({ videoUri, fps, onFrameUpdate, onLoad, style, playerRef }) {
  const source = videoUri || null;
  const player = useVideoPlayer(source, (instance) => {
    instance.loop = false;
    instance.timeUpdateEventInterval = 1 / Math.max(1, fps);
  });

  useEffect(() => {
    if (!player) return undefined;

    const timeSub = player.addListener?.('timeUpdate', (payload) => {
      if (onFrameUpdate && typeof payload?.currentTime === 'number') {
        const frameIdx = Math.round(payload.currentTime * fps);
        onFrameUpdate(frameIdx, Boolean(player.playing));
      }
    });

    const statusSub = player.addListener?.('statusChange', (payload) => {
      if (payload?.status === 'readyToPlay' && onLoad) {
        onLoad({
          isLoaded: true,
          durationMillis: Math.round((player.duration || 0) * 1000),
        });
      }
    });

    return () => {
      timeSub?.remove?.();
      statusSub?.remove?.();
    };
  }, [player, fps, onFrameUpdate, onLoad]);

  useImperativeHandle(
    playerRef,
    () => ({
      playAsync: async () => {
        player.play();
      },
      pauseAsync: async () => {
        player.pause();
      },
      setPositionAsync: async (positionMillis) => {
        player.currentTime = Math.max(0, positionMillis / 1000);
        if (onFrameUpdate) {
          const frameIdx = Math.round((positionMillis / 1000) * fps);
          onFrameUpdate(frameIdx, Boolean(player.playing));
        }
      },
      setRateAsync: async (rate) => {
        player.playbackRate = rate;
      },
    }),
    [player, fps, onFrameUpdate]
  );

  return (
    <VideoView
      player={player}
      style={[StyleSheet.absoluteFill, style]}
      contentFit="contain"
      nativeControls={false}
    />
  );
}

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
    <ActiveVideoPlayer
      videoUri={videoUri}
      fps={fps}
      onFrameUpdate={onFrameUpdate}
      onLoad={onLoad}
      style={style}
      playerRef={ref}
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
