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
 * @param {number|null} [props.selectedJointId]
 * @param {number[]} [props.inspectableIndices]
 */
export function SkeletonOverlay({
  landmarks,
  width,
  height,
  selectedJointId,
  inspectableIndices = [],
}) {
  const { colors } = useTheme();

  if (!Array.isArray(landmarks) || landmarks.length < 33 || !width || !height) {
    return null;
  }

  const inspectSet = new Set(inspectableIndices);

  return (
    <View style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {SKELETON_CONNECTIONS.map(([idxA, idxB], idx) => {
          const a = landmarks[idxA];
          const b = landmarks[idxB];
          if (!a || !b || (a.visibility ?? 1) < 0.25 || (b.visibility ?? 1) < 0.25) {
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
              strokeWidth={3.5}
              strokeLinecap="round"
            />
          );
        })}

        {landmarks.map((lm, idx) => {
          if (!lm || (lm.visibility ?? 1) < 0.25) return null;
          const cx = lm.x * width;
          const cy = lm.y * height;
          const isSelected = selectedJointId === idx;
          const isInspectable = inspectSet.has(idx);

          return (
            <React.Fragment key={`joint-${idx}`}>
              {isSelected ? (
                <Circle
                  cx={cx}
                  cy={cy}
                  r={14}
                  fill="rgba(239, 68, 68, 0.28)"
                  stroke={colors.skeletonAlert}
                  strokeWidth={2}
                />
              ) : null}
              <Circle
                cx={cx}
                cy={cy}
                r={isSelected ? 8 : isInspectable ? 6 : 4}
                fill={isSelected ? colors.skeletonAlert : colors.skeletonJoint}
                stroke={colors.background}
                strokeWidth={1.5}
              />
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

export default SkeletonOverlay;
