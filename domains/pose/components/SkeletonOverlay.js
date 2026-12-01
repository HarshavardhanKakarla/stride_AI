/**
 * @fileoverview SVG Skeleton overlay rendering 33-point landmarks and bone connections.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { SKELETON_CONNECTIONS } from '../../../contracts/LandmarkContract';
import { useTheme } from '../../../platform/design';

/**
 * @param {object} props
 * @param {Array} props.landmarks
 * @param {number} props.width
 * @param {number} props.height
 * @param {string} [props.selectedJointId]
 * @param {(landmarkIndex:number) => void} [props.onJointPress]
 */
export function SkeletonOverlay({
  landmarks,
  width,
  height,
  selectedJointId,
  onJointPress,
}) {
  const { colors } = useTheme();

  if (!Array.isArray(landmarks) || landmarks.length < 33 || !width || !height) {
    return null;
  }

  return (
    <View style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="box-none">
      <Svg width={width} height={height}>
        {SKELETON_CONNECTIONS.map(([idxA, idxB], idx) => {
          const a = landmarks[idxA];
          const b = landmarks[idxB];
          if (!a || !b || (a.visibility ?? 1) < 0.3 || (b.visibility ?? 1) < 0.3) {
            return null;
          }
          return (
            <Line
              key={`bone-${idx}`}
              x1={a.x * width}
              y1={a.y * height}
              x2={b.x * width}
              y2={b.y * height}
              stroke={colors.skeletonBone}
              strokeWidth={3}
              strokeLinecap="round"
            />
          );
        })}

        {landmarks.map((lm, idx) => {
          if (!lm || (lm.visibility ?? 1) < 0.3) return null;
          const isSelected = selectedJointId === idx;
          return (
            <Circle
              key={`joint-${idx}`}
              cx={lm.x * width}
              cy={lm.y * height}
              r={isSelected ? 8 : 4.5}
              fill={isSelected ? colors.skeletonAlert : colors.skeletonJoint}
              stroke={colors.background}
              strokeWidth={1.5}
              onPress={onJointPress ? () => onJointPress(idx) : undefined}
            />
          );
        })}
      </Svg>
    </View>
  );
}

export default SkeletonOverlay;

