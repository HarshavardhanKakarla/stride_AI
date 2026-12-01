/**
 * @fileoverview Camera angle selection screen (Side, Front, Rear view).
 */

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeScreen, Text, Card, Badge, Button, useTheme } from '../../../platform/design';
import { CAMERA_ANGLE_LIST } from '../constants/cameraAngles';
import { useCaptureStore } from '../store/captureStore';

export function AngleSelectScreen({ navigation }) {
  const { colors, spacing } = useTheme();
  const selectedAngle = useCaptureStore((s) => s.selectedAngle);
  const setSelectedAngle = useCaptureStore((s) => s.setSelectedAngle);

  const handleSelect = (angleId) => {
    setSelectedAngle(angleId);
  };

  const handleContinue = () => {
    navigation?.navigate('SetupGuide', { cameraAngle: selectedAngle });
  };

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <Text variant="label" color="accent">
          STEP 1 OF 3
        </Text>
        <Text variant="h1" style={{ marginTop: spacing.xs }}>
          Select Camera Angle
        </Text>
        <Text variant="body" color="secondary" style={{ marginTop: spacing.xs, marginBottom: spacing.lg }}>
          Choose the recording perspective for your biomechanics analysis.
        </Text>

        <View style={{ gap: spacing.md }}>
          {CAMERA_ANGLE_LIST.map((angle) => {
            const isSelected = selectedAngle === angle.id;
            return (
              <Card
                key={angle.id}
                elevated={isSelected}
                onPress={() => handleSelect(angle.id)}
                style={{
                  borderColor: isSelected ? colors.primary : colors.border,
                  borderWidth: isSelected ? 2 : 1,
                }}
              >
                <View style={styles.cardHeader}>
                  <View>
                    <Text variant="h3">{angle.title}</Text>
                    <Text variant="caption" color="secondary">
                      {angle.subtitle}
                    </Text>
                  </View>
                  <Badge
                    label={isSelected ? 'SELECTED' : angle.distance}
                    variant={isSelected ? 'info' : 'neutral'}
                  />
                </View>

                <Text variant="bodySmall" color="secondary" style={{ marginTop: spacing.sm }}>
                  {angle.description}
                </Text>

                <View style={[styles.chips, { marginTop: spacing.sm }]}>
                  {angle.metrics.slice(0, 4).map((m) => (
                    <Badge key={m} label={m} variant="neutral" style={styles.chip} />
                  ))}
                </View>
              </Card>
            );
          })}
        </View>

        <View style={{ marginTop: spacing.xl }}>
          <Button title="Continue to Setup Guide" onPress={handleContinue} fullWidth size="lg" />
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    marginRight: 4,
    marginBottom: 4,
  },
});

export default AngleSelectScreen;

