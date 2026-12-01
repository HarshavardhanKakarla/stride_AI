/**
 * @fileoverview Animated ProgressBar primitive.
 */

import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/useTheme';

/**
 * @param {object} props
 * @param {number} props.progress Normalized progress [0, 1] or percentage [0, 100]
 * @param {string} [props.color]
 * @param {number} [props.height=8]
 * @param {import('react-native').ViewStyle} [props.style]
 */
export function ProgressBar({ progress = 0, color, height = 8, style, testID }) {
  const { colors, radii } = useTheme();
  const normalized = progress > 1 ? Math.min(1, progress / 100) : Math.max(0, progress);
  const animatedWidth = useSharedValue(normalized);

  useEffect(() => {
    animatedWidth.value = withTiming(normalized, { duration: 280 });
  }, [normalized, animatedWidth]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${Math.round(animatedWidth.value * 100)}%`,
  }));

  return (
    <View
      testID={testID}
      style={[
        styles.track,
        {
          height,
          borderRadius: radii.full,
          backgroundColor: colors.surfaceSubtle,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            borderRadius: radii.full,
            backgroundColor: color || colors.primary,
          },
          fillStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});

export default ProgressBar;

