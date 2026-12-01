/**
 * @fileoverview Synchronized dual-video playback panel for Run A vs Run B.
 */

import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { Card, Text, Button, useTheme } from '../../../platform/design';

export function SyncedPlayback({ videoUriA, videoUriB }) {
  const { colors, spacing } = useTheme();
  const refA = useRef(null);
  const refB = useRef(null);
  const [playing, setPlaying] = useState(false);

  const toggleSync = async () => {
    if (playing) {
      await Promise.all([refA.current?.pauseAsync?.(), refB.current?.pauseAsync?.()]);
      setPlaying(false);
    } else {
      await Promise.all([refA.current?.playAsync?.(), refB.current?.playAsync?.()]);
      setPlaying(true);
    }
  };

  return (
    <Card padding="sm">
      <View style={styles.splitRow}>
        <View style={[styles.pane, { backgroundColor: colors.surfaceSubtle }]}>
          {videoUriA && videoUriA !== 'local://session' ? (
            <Video ref={refA} source={{ uri: videoUriA }} style={StyleSheet.absoluteFill} resizeMode={ResizeMode.CONTAIN} />
          ) : (
            <Text variant="caption" color="muted">Run A</Text>
          )}
        </View>
        <View style={[styles.pane, { backgroundColor: colors.surfaceSubtle }]}>
          {videoUriB && videoUriB !== 'local://session' ? (
            <Video ref={refB} source={{ uri: videoUriB }} style={StyleSheet.absoluteFill} resizeMode={ResizeMode.CONTAIN} />
          ) : (
            <Text variant="caption" color="muted">Run B</Text>
          )}
        </View>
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

