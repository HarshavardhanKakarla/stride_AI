/**
 * @fileoverview Clean, branded camera angle selection screen (Side, Front, Rear view).
 */

import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandLogo, SafeScreen, Text, Card, Badge, Button, useTheme } from '../../../platform/design';
import { CAMERA_ANGLE_LIST } from '../constants/cameraAngles';
import { useCaptureStore } from '../store/captureStore';

const ANGLE_ICONS = {
  side: 'walk-outline',
  front: 'body-outline',
  rear: 'analytics-outline',
};

export function AngleSelectScreen({ navigation }) {
  const { colors, radii, spacing } = useTheme();
  const selectedAngle = useCaptureStore((s) => s.selectedAngle);
  const setSelectedAngle = useCaptureStore((s) => s.setSelectedAngle);

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandBar}>
          <BrandLogo size={36} showWordmark showTagline />
          <Pressable
            onPress={() => navigation?.navigate('Manual')}
            style={[
              styles.manualBtn,
              {
                backgroundColor: colors.surfaceSubtle,
                borderColor: colors.border,
                borderRadius: radii.full,
              },
            ]}
            accessibilityLabel="Open User Manual"
          >
            <Ionicons name="book-outline" size={16} color={colors.primary} style={{ marginRight: 6 }} />
            <Text variant="caption" style={{ fontWeight: '700', color: colors.textPrimary }}>
              Manual
            </Text>
          </Pressable>
        </View>

        <Text variant="h2" style={{ marginTop: spacing.lg }}>
          Capture Session
        </Text>
        <Text variant="bodySmall" color="secondary" style={{ marginTop: 4, marginBottom: spacing.lg }}>
          Select a camera perspective to begin analysis.
        </Text>

        <View style={{ gap: spacing.md }}>
          {CAMERA_ANGLE_LIST.map((angle) => {
            const isSelected = selectedAngle === angle.id;
            const iconName = ANGLE_ICONS[angle.id] || 'videocam-outline';

            return (
              <Card
                key={angle.id}
                elevated={isSelected}
                onPress={() => setSelectedAngle(angle.id)}
                style={{
                  borderColor: isSelected ? colors.primary : colors.border,
                  borderWidth: isSelected ? 2 : 1,
                }}
              >
                <View style={styles.cardRow}>
                  <View
                    style={[
                      styles.iconTile,
                      {
                        backgroundColor: isSelected ? colors.primarySubtle : colors.surfaceSubtle,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <Ionicons
                      name={iconName}
                      size={24}
                      color={isSelected ? colors.primary : colors.textSecondary}
                    />
                  </View>

                  <View style={styles.cardContent}>
                    <View style={styles.titleRow}>
                      <Text variant="h4">{angle.title}</Text>
                      <Badge
                        label={isSelected ? 'ACTIVE' : angle.distance}
                        variant={isSelected ? 'info' : 'neutral'}
                      />
                    </View>
                    <Text variant="caption" color="secondary" style={{ marginTop: 2 }}>
                      {angle.subtitle}
                    </Text>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>

        <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
          <Button
            title="Start Camera"
            variant="accent"
            size="lg"
            fullWidth
            onPress={() => navigation?.navigate('Capture', { cameraAngle: selectedAngle })}
          />
          <Button
            title="Quick Framing Check"
            variant="secondary"
            fullWidth
            onPress={() => navigation?.navigate('SetupGuide', { cameraAngle: selectedAngle })}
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
  brandBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  manualBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconTile: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default AngleSelectScreen;
