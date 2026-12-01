/**
 * @fileoverview Ankle stride trajectory trail rendered across recent frames.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { LandmarkIndex } from '../../../contracts/LandmarkContract';

export function StridePath({ landmarkFrames = [], currentFrame = 0, width, height, visible = true }) {
  if (!visible || !Array.isArray(landmarkFrames) || !width || !height) return null;

  const start = Math.max(0, currentFrame - 15);
  const slice = landmarkFrames.slice(start, currentFrame + 1);
  if (slice.length < 2) return null;

  const leftPoints = slice
    .map((f) => f.landmarks?.[LandmarkIndex.LEFT_ANKLE])
    .filter(Boolean)
    .map((p) => `${(p.x * width).toFixed(1)},${(p.y * height).toFixed(1)}`)
    .join(' ');

  const rightPoints = slice
    .map((f) => f.landmarks?.[LandmarkIndex.RIGHT_ANKLE])
    .filter(Boolean)
    .map((p) => `${(p.x * width).toFixed(1)},${(p.y * height).toFixed(1)}`)
    .join(' ');

  return (
    <View style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {leftPoints ? (
          <Polyline points={leftPoints} fill="none" stroke="#3B82F6" strokeWidth={2.5} />
        ) : null}
        {rightPoints ? (
          <Polyline points={rightPoints} fill="none" stroke="#EF4444" strokeWidth={2.5} />
        ) : null}
      </Svg>
    </View>
  );
}

export default StridePath;

