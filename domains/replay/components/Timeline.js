/**
 * @fileoverview Scrubbable timeline bar using Reanimated & Gesture Handler.
 */

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { useTheme } from '../../../platform/design';
import { EventMarkers } from './EventMarkers';

export function Timeline({
  currentFrame = 0,
  totalFrames = 1,
  events = [],
  onSeek,
}) {
  const { colors, radii } = useTheme();
  const [barWidth, setBarWidth] = useState(300);

  const progress = totalFrames > 1 ? currentFrame / (totalFrames - 1) : 0;

  const seekByX = (x) => {
    const ratio = Math.max(0, Math.min(1, x / Math.max(1, barWidth)));
    const targetFrame = Math.round(ratio * Math.max(0, totalFrames - 1));
    onSeek?.(targetFrame);
  };

  const pan = Gesture.Pan().onUpdate((e) => {
    runOnJS(seekByX)(e.x);
  });

  const tap = Gesture.Tap().onEnd((e) => {
    runOnJS(seekByX)(e.x);
  });

  const composed = Gesture.Race(pan, tap);

  return (
    <View style={styles.wrapper}>
      <EventMarkers
        events={events}
        totalFrames={totalFrames}
        onSelectEvent={(evt) => onSeek?.(evt.frameIndex)}
      />

      <GestureDetector gesture={composed}>
        <View
          onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
          style={[
            styles.track,
            { backgroundColor: colors.surfaceSubtle, borderRadius: radii.full },
          ]}
        >
          <View
            style={[
              styles.fill,
              {
                width: `${Math.round(progress * 100)}%`,
                backgroundColor: colors.primary,
                borderRadius: radii.full,
              },
            ]}
          />
          <View
            style={[
              styles.thumb,
              {
                left: `${Math.round(progress * 100)}%`,
                backgroundColor: colors.accent,
                borderColor: colors.background,
              },
            ]}
          />
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingVertical: 6,
  },
  track: {
    height: 10,
    width: '100%',
    position: 'relative',
    justifyContent: 'center',
  },
  fill: {
    height: '100%',
  },
  thumb: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    marginLeft: -9,
  },
});

export default Timeline;

