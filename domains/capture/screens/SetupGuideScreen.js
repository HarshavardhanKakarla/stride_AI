/**
 * @fileoverview Pre-recording camera placement and lighting setup guide screen.
 */

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeScreen, Text, Card, Button, Badge, useTheme } from '../../../platform/design';
import { AngleGuide } from '../components/AngleGuide';
import { useCaptureStore } from '../store/captureStore';

const CHECKLIST = [
  { title: 'Full Body in Frame', detail: 'Ensure head-to-toe visibility throughout the entire stride.' },
  { title: 'Distance 3–5 Meters', detail: 'Place tripod or phone on a stable surface perpendicular or aligned to path.' },
  { title: 'Good Lighting', detail: 'Outdoor daylight or bright indoor gym lighting improves landmark accuracy.' },
  { title: 'Minimal Loose Clothing', detail: 'Fitted running attire helps MediaPipe track hip, knee, and ankle joints.' },
];

export function SetupGuideScreen({ navigation, route }) {
  const { spacing } = useTheme();
  const storeAngle = useCaptureStore((s) => s.selectedAngle);
  const cameraAngle = route?.params?.cameraAngle || storeAngle || 'side';

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <Text variant="label" color="accent">
          STEP 2 OF 3
        </Text>
        <Text variant="h1" style={{ marginTop: spacing.xs }}>
          Camera Setup Guide
        </Text>
        <Text variant="body" color="secondary" style={{ marginTop: spacing.xs, marginBottom: spacing.lg }}>
          Follow these guidelines for clinical-grade pose tracking at 25–30 FPS.
        </Text>

        <AngleGuide cameraAngle={cameraAngle} />

        <Card style={{ marginTop: spacing.lg }}>
          <Text variant="h4" style={{ marginBottom: spacing.md }}>
            Pre-Flight Checklist
          </Text>
          <View style={{ gap: spacing.md }}>
            {CHECKLIST.map((item, idx) => (
              <View key={item.title} style={styles.checkItem}>
                <Badge label={`${idx + 1}`} variant="positive" style={{ marginRight: spacing.sm }} />
                <View style={{ flex: 1 }}>
                  <Text variant="h4">{item.title}</Text>
                  <Text variant="bodySmall" color="secondary" style={{ marginTop: 2 }}>
                    {item.detail}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </Card>

        <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
          <Button
            title="Open Camera & Validate"
            variant="accent"
            size="lg"
            fullWidth
            onPress={() => navigation?.navigate('Capture', { cameraAngle })}
          />
          <Button
            title="Change Camera Angle"
            variant="ghost"
            fullWidth
            onPress={() => navigation?.goBack()}
          />
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
});

export default SetupGuideScreen;

