/**
 * @fileoverview Joint name labels rendered next to key landmarks on the skeleton overlay.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LandmarkIndex } from '../../../contracts/LandmarkContract';
import { Text, useTheme } from '../../../platform/design';

const LABELED_JOINTS = [
  { index: LandmarkIndex.NOSE, label: 'Head' },
  { index: LandmarkIndex.LEFT_SHOULDER, label: 'L Shoulder' },
  { index: LandmarkIndex.LEFT_HIP, label: 'L Hip' },
  { index: LandmarkIndex.LEFT_KNEE, label: 'L Knee' },
  { index: LandmarkIndex.LEFT_ANKLE, label: 'L Ankle' },
];

export function LandmarkLabels({ landmarks, width, height, visible = true }) {
  const { colors } = useTheme();
  if (!visible || !Array.isArray(landmarks) || !width || !height) return null;

  return (
    <View style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="none">
      {LABELED_JOINTS.map(({ index, label }) => {
        const lm = landmarks[index];
        if (!lm || (lm.visibility ?? 1) < 0.4) return null;
        return (
          <View
            key={label}
            style={[
              styles.tag,
              {
                left: Math.min(width - 70, Math.max(4, lm.x * width + 8)),
                top: Math.min(height - 20, Math.max(4, lm.y * height - 8)),
                backgroundColor: colors.overlay,
              },
            ]}
          >
            <Text variant="caption" style={{ color: '#FFFFFF', fontSize: 10 }}>
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    position: 'absolute',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
});

export default LandmarkLabels;

