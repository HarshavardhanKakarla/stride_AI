/**
 * @fileoverview Bounding box overlay indicating detected runner frame bounds.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../../platform/design';

export function BodyDetectionOverlay({ landmarks, fullBodyDetected = false }) {
  const { colors, radii } = useTheme();
  if (!Array.isArray(landmarks) || landmarks.length === 0) {
    return (
      <View
        pointerEvents="none"
        style={[
          styles.guideBox,
          {
            borderColor: colors.warning,
            borderRadius: radii.lg,
          },
        ]}
      />
    );
  }

  return (
    <View
      pointerEvents="none"
      style={[
        styles.guideBox,
        {
          borderColor: fullBodyDetected ? colors.positive : colors.warning,
          borderRadius: radii.lg,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  guideBox: {
    position: 'absolute',
    top: '10%',
    bottom: '12%',
    left: '12%',
    right: '12%',
    borderWidth: 2,
    borderStyle: 'dashed',
    opacity: 0.75,
  },
});

export default BodyDetectionOverlay;

