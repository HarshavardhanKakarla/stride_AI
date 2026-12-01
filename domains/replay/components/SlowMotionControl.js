/**
 * @fileoverview Slow-motion playback speed selector (1.0x, 0.5x, 0.25x, 0.1x).
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton } from '../../../platform/design';
import { PLAYBACK_SPEEDS } from '../constants/replayConfig';

export function SlowMotionControl({ speed = 1.0, onChangeSpeed }) {
  return (
    <View style={styles.row}>
      {PLAYBACK_SPEEDS.map((preset) => (
        <IconButton
          key={preset}
          icon={`${preset}x`}
          active={speed === preset}
          onPress={() => onChangeSpeed?.(preset)}
          size={34}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
  },
});

export default SlowMotionControl;

