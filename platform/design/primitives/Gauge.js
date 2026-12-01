/**
 * @fileoverview Circular SVG score gauge primitive (0-100).
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

/**
 * Resolves a semantic color based on score [0, 100].
 *
 * @param {number} score
 * @param {object} colors
 * @returns {string}
 */
function resolveScoreColor(score, colors) {
  if (score >= 90) return colors.positive;
  if (score >= 75) return colors.primary;
  if (score >= 60) return colors.warning;
  return colors.critical;
}

/**
 * @param {object} props
 * @param {number} props.score Score from 0 to 100
 * @param {number} [props.size=140]
 * @param {number} [props.strokeWidth=12]
 * @param {string} [props.label]
 * @param {string} [props.color]
 */
export function Gauge({ score = 0, size = 140, strokeWidth = 12, label, color, testID }) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const activeColor = color || resolveScoreColor(clamped, colors);

  return (
    <View testID={testID} style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.surfaceSubtle}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text variant="metricValue" style={{ color: activeColor, fontSize: size * 0.24, lineHeight: size * 0.28 }}>
          {clamped}
        </Text>
        {label ? (
          <Text variant="caption" color="secondary" style={styles.label}>
            {label}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: 2,
  },
});

export default Gauge;

