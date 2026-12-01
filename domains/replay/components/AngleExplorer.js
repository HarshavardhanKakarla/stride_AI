/**
 * @fileoverview Toggleable live joint angle badges rendered on the replay canvas.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from '../../../platform/design';

export function AngleExplorer({ angles, visible = true }) {
  const { colors, radii } = useTheme();
  if (!visible || !angles) return null;

  const items = [
    { label: 'L Knee', val: `${angles.kneeFlexionLeft}°` },
    { label: 'R Knee', val: `${angles.kneeFlexionRight}°` },
    { label: 'Torso', val: `${angles.torsoLean}°` },
    { label: 'L Hip', val: `${angles.hipExtensionLeft}°` },
  ];

  return (
    <View
      pointerEvents="none"
      style={[
        styles.container,
        { backgroundColor: colors.overlay, borderRadius: radii.md },
      ]}
    >
      {items.map((item) => (
        <View key={item.label} style={styles.row}>
          <Text variant="caption" style={{ color: '#9CA3AF' }}>
            {item.label}
          </Text>
          <Text variant="caption" style={{ color: '#34D399', fontWeight: '700' }}>
            {item.val}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 8,
    gap: 4,
    minWidth: 105,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
});

export default AngleExplorer;

