/**
 * @fileoverview Synchronized dual-video playback panel for Run A vs Run B.
 */

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { Card, Text, Button, useTheme } from '../../../platform/design';

function SyncedVideoPane({ uri, label, colors, player }) {
  if (!uri || uri === 'local://session') {
    return (
      <View style={[styles.pane, { backgroundColor: colors.surfaceSubtle }]}>
        <Text variant="caption" color="muted">{label}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.pane, { backgroundColor: colors.surfaceSubtle }]}>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        nativeControls={false}
      />
    </View>
  );
}

export function SyncedPlayback({ videoUriA, videoUriB }) {
  const { colors, spacing } = useTheme();
  const [playing, setPlaying] = useState(false);

  const sourceA = videoUriA && videoUriA !== 'local://session' ? videoUriA : null;
  const sourceB = videoUriB && videoUriB !== 'local://session' ? videoUriB : null;

  const playerA = useVideoPlayer(sourceA, (instance) => {
    instance.loop = false;
  });
  const playerB = useVideoPlayer(sourceB, (instance) => {
    instance.loop = false;
  });

  const toggleSync = () => {
    if (playing) {
      playerA?.pause?.();
      playerB?.pause?.();
      setPlaying(false);
    } else {
      if (sourceA) playerA?.play?.();
      if (sourceB) playerB?.play?.();
      setPlaying(true);
    }
  };

  return (
    <Card padding="sm">
      <View style={styles.splitRow}>
        <SyncedVideoPane uri={videoUriA} label="Run A" colors={colors} player={playerA} />
        <SyncedVideoPane uri={videoUriB} label="Run B" colors={colors} player={playerB} />
      </View>
      <View style={{ marginTop: spacing.sm }}>
        <Button title={playing ? 'Pause Synced' : 'Play Synced'} onPress={toggleSync} size="sm" fullWidth />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  splitRow: {
    flexDirection: 'row',
    gap: 8,
    height: 180,
  },
  pane: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SyncedPlayback;
