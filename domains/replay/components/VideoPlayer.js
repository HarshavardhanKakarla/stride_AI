/**
 * @fileoverview Custom expo-video player wrapper emitting high-frequency time updates for skeleton sync.
 */

import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import { StyleSheet, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { Text, useTheme } from '../../../platform/design';

function ActiveVideoPlayer({ videoUri, onTimeUpdate, onLoad, onPlayStateChange, style, playerRef }) {
  const source = videoUri || null;
  const player = useVideoPlayer(source, (instance) => {
    instance.loop = false;
    instance.timeUpdateEventInterval = 0.04;
  });

  useEffect(() => {
    if (!player) return undefined;

    const timeSub = player.addListener?.('timeUpdate', (payload) => {
      if (onTimeUpdate && typeof payload?.currentTime === 'number') {
        onTimeUpdate(Math.round(payload.currentTime * 1000), Boolean(player.playing));
      }
    });

    const playSub = player.addListener?.('playingChange', (payload) => {
      onPlayStateChange?.(Boolean(payload?.isPlaying));
    });

    const endSub = player.addListener?.('playToEnd', () => {
      onPlayStateChange?.(false);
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
      playSub?.remove?.();
      endSub?.remove?.();
      statusSub?.remove?.();
    };
  }, [player, onTimeUpdate, onLoad, onPlayStateChange]);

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
        const clampedMs = Math.max(0, positionMillis);
        player.currentTime = clampedMs / 1000;
        onTimeUpdate?.(clampedMs, Boolean(player.playing));
      },
      setRateAsync: async (rate) => {
        player.playbackRate = rate;
      },
    }),
    [player, onTimeUpdate]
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
  { videoUri, fps = 30, onTimeUpdate, onFrameUpdate, onLoad, onPlayStateChange, style },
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

  const handleTime = (ms, playing) => {
    onTimeUpdate?.(ms, playing);
    if (onFrameUpdate) {
      onFrameUpdate(Math.round((ms / 1000) * fps), playing);
    }
  };

  return (
    <ActiveVideoPlayer
      videoUri={videoUri}
      onTimeUpdate={handleTime}
      onLoad={onLoad}
      onPlayStateChange={onPlayStateChange}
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
