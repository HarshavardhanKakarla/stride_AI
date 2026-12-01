/**
 * @fileoverview Visualizes ground contact and pelvic/shoulder alignment markers on replay canvas.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { LandmarkIndex } from '../../../contracts/LandmarkContract';

export function GroundContactMarkers({
  landmarks,
  width,
  height,
  showGroundContact = true,
  showPelvicAlignment = false,
  showShoulderAlignment = false,
}) {
  if (!Array.isArray(landmarks) || landmarks.length < 33 || !width || !height) return null;

  const lAnkle = landmarks[LandmarkIndex.LEFT_ANKLE];
  const rAnkle = landmarks[LandmarkIndex.RIGHT_ANKLE];
  const lHip = landmarks[LandmarkIndex.LEFT_HIP];
  const rHip = landmarks[LandmarkIndex.RIGHT_HIP];
  const lShoulder = landmarks[LandmarkIndex.LEFT_SHOULDER];
  const rShoulder = landmarks[LandmarkIndex.RIGHT_SHOULDER];

  return (
    <View style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {showGroundContact && lAnkle ? (
          <Circle cx={lAnkle.x * width} cy={lAnkle.y * height} r={10} stroke="#3B82F6" strokeWidth={2} fill="none" />
        ) : null}
        {showGroundContact && rAnkle ? (
          <Circle cx={rAnkle.x * width} cy={rAnkle.y * height} r={10} stroke="#EF4444" strokeWidth={2} fill="none" />
        ) : null}
        {showPelvicAlignment && lHip && rHip ? (
          <Line
            x1={lHip.x * width}
            y1={lHip.y * height}
            x2={rHip.x * width}
            y2={rHip.y * height}
            stroke="#10B981"
            strokeWidth={3}
            strokeDasharray="6,4"
          />
        ) : null}
        {showShoulderAlignment && lShoulder && rShoulder ? (
          <Line
            x1={lShoulder.x * width}
            y1={lShoulder.y * height}
            x2={rShoulder.x * width}
            y2={rShoulder.y * height}
            stroke="#8B5CF6"
            strokeWidth={3}
            strokeDasharray="6,4"
          />
        ) : null}
      </Svg>
    </View>
  );
}

export default GroundContactMarkers;

