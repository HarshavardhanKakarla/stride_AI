/**
 * @fileoverview Minimal icon-driven pre-recording framing check screen.
 */

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen, Text, Card, Button, IconButton, useTheme } from '../../../platform/design';
import { AngleGuide } from '../components/AngleGuide';
import { useCaptureStore } from '../store/captureStore';

const CHECKLIST = [
  { icon: 'body-outline', title: 'Full Body Visible', detail: 'Head-to-toe framing across strides' },
  { icon: 'resize-outline', title: '3–5m Distance', detail: 'Stable tripod at hip height' },
  { icon: 'sunny-outline', title: 'Clear Lighting', detail: 'Daylight or bright indoor space' },
];

export function SetupGuideScreen({ navigation, route }) {
  const { colors, radii, spacing } = useTheme();
  const storeAngle = useCaptureStore((s) => s.selectedAngle);
  const cameraAngle = route?.params?.cameraAngle || storeAngle || 'side';

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <IconButton
            icon={<Ionicons name="arrow-back" size={20} color={colors.textPrimary} />}
            label="Back"
            onPress={() => navigation?.goBack()}
          />
          <IconButton
            icon={<Ionicons name="book-outline" size={20} color={colors.primary} />}
            label="User Manual"
            onPress={() => navigation?.navigate('Manual')}
          />
        </View>

        <Text variant="h2" style={{ marginTop: spacing.md, marginBottom: spacing.md }}>
          Framing Check
        </Text>

        <AngleGuide cameraAngle={cameraAngle} />

        <Card style={{ marginTop: spacing.md }}>
          <View style={{ gap: spacing.md }}>
            {CHECKLIST.map((item) => (
              <View key={item.title} style={styles.checkItem}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: colors.positiveSubtle, borderRadius: radii.md, marginRight: spacing.sm },
                  ]}
                >
                  <Ionicons name={item.icon} size={18} color={colors.positive} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="h4">{item.title}</Text>
                  <Text variant="caption" color="secondary">
                    {item.detail}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </Card>

        <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
          <Button
            title="Open Camera"
            variant="accent"
            size="lg"
            fullWidth
            onPress={() => navigation?.navigate('Capture', { cameraAngle })}
          />
          <Button
            title="Read Full User Manual"
            variant="ghost"
            fullWidth
            onPress={() => navigation?.navigate('Manual')}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SetupGuideScreen;
