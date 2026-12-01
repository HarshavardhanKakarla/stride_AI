/**
 * @fileoverview Clean icon-based camera placement summary card for Side, Front, or Rear view.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Text, Badge, useTheme } from '../../../platform/design';
import { CAMERA_ANGLES } from '../constants/cameraAngles';

export function AngleGuide({ cameraAngle = 'side' }) {
  const { colors, spacing } = useTheme();
  const config = CAMERA_ANGLES[cameraAngle] || CAMERA_ANGLES.side;

  const specs = [
    { icon: 'resize-outline', text: config.distance },
    { icon: 'compass-outline', text: config.orientation },
    { icon: 'videocam-outline', text: '720p+ @ 30 FPS (max 60s)' },
  ];

  return (
    <Card elevated style={styles.card}>
      <View style={styles.topRow}>
        <Text variant="h3">{config.title}</Text>
        <Badge label={config.subtitle.split(' ')[0].toUpperCase()} variant="info" />
      </View>

      <View style={{ marginTop: spacing.md, gap: 8 }}>
        {specs.map((item) => (
          <View key={item.text} style={styles.specRow}>
            <Ionicons name={item.icon} size={16} color={colors.primary} style={{ marginRight: 8 }} />
            <Text variant="bodySmall" color="secondary">
              {item.text}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  specRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default AngleGuide;
