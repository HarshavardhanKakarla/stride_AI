/**
 * @fileoverview Joint inspection panel displaying current angle, ideal range, and deviation.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Text, Badge, IconButton, useTheme } from '../../../platform/design';
import { INSPECTABLE_JOINTS } from '../constants/replayConfig';

export function JointInspector({ selectedJointId, angles, onClose }) {
  const { colors, spacing } = useTheme();
  if (!selectedJointId || !angles) return null;

  const joint = INSPECTABLE_JOINTS.find((j) => j.id === selectedJointId);
  if (!joint) return null;

  const currentVal = angles[joint.metricKey] ?? 0;
  const inRange = currentVal >= joint.idealMin && currentVal <= joint.idealMax;
  const deviation = inRange
    ? 0
    : currentVal < joint.idealMin
    ? Math.round((joint.idealMin - currentVal) * 10) / 10
    : Math.round((currentVal - joint.idealMax) * 10) / 10;

  return (
    <Card elevated style={styles.sheet}>
      <View style={styles.header}>
        <View>
          <Text variant="h4">{joint.label}</Text>
          <Badge
            label={inRange ? 'WITHIN IDEAL RANGE' : `${deviation}${joint.unit} DEVIATION`}
            variant={inRange ? 'positive' : 'warning'}
            style={{ marginTop: 4 }}
          />
        </View>
        <IconButton
          icon={<Ionicons name="close" size={18} color={colors.textPrimary} />}
          label="Close inspector"
          onPress={onClose}
          size={34}
        />
      </View>

      <View style={[styles.metricsRow, { marginTop: spacing.md }]}>
        <View>
          <Text variant="caption" color="secondary">
            Current
          </Text>
          <Text variant="h2" color={inRange ? 'positive' : 'warning'}>
            {currentVal}{joint.unit}
          </Text>
        </View>
        <View>
          <Text variant="caption" color="secondary">
            Recommended
          </Text>
          <Text variant="h2">
            {joint.idealMin}{joint.unit}–{joint.idealMax}{joint.unit}
          </Text>
        </View>
      </View>

      <Text variant="bodySmall" color="secondary" style={{ marginTop: spacing.sm }}>
        {joint.tip}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

export default JointInspector;
