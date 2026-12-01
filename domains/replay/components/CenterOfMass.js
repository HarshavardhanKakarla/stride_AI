/**
 * @fileoverview Center of Mass crosshair marker rendered on the replay canvas.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

export function CenterOfMass({ com, width, height, visible = true }) {
  if (!visible || !com || !width || !height) return null;
  const cx = com.x * width;
  const cy = com.y * height;

  return (
    <View style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="none">
      <Svg width={width} height={height}>
        <Circle cx={cx} cy={cy} r={8} stroke="#F59E0B" strokeWidth={2} fill="rgba(245,158,11,0.3)" />
        <Line x1={cx - 12} y1={cy} x2={cx + 12} y2={cy} stroke="#F59E0B" strokeWidth={1.5} />
        <Line x1={cx} y1={cy - 12} x2={cx} y2={cy + 12} stroke="#F59E0B" strokeWidth={1.5} />
      </Svg>
    </View>
  );
}

export default CenterOfMass;

