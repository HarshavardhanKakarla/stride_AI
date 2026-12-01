/**
 * @fileoverview Visual camera placement guide card for Side, Front, or Rear view.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, Badge, useTheme } from '../../../platform/design';
import { CAMERA_ANGLES } from '../constants/cameraAngles';

export function AngleGuide({ cameraAngle = 'side' }) {
  const { spacing } = useTheme();
  const config = CAMERA_ANGLES[cameraAngle] || CAMERA_ANGLES.side;

  return (
    <Card elevated style={styles.card}>
      <Badge label={config.title.toUpperCase()} variant="info" />
      <Text variant="h3" style={{ marginTop: spacing.sm }}>
        {config.subtitle}
      </Text>
      <Text variant="bodySmall" color="secondary" style={{ marginTop: spacing.xs }}>
        {config.description}
      </Text>

      <View style={{ marginTop: spacing.md, gap: 6 }}>
        <Text variant="bodySmall">📏 Distance: {config.distance}</Text>
        <Text variant="bodySmall">📐 Placement: {config.orientation}</Text>
        <Text variant="bodySmall">🎥 Quality: 720p+ @ 30 FPS (up to 60s)</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
});

export default AngleGuide;

