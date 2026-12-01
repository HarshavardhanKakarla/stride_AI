/**
 * @fileoverview Branded StrideAI User Manual screen replacing inline text clutter.
 */

import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandLogo, Card, Badge, SafeScreen, Text, useTheme } from '../../../platform/design';

const MANUAL_SECTIONS = [
  {
    id: 'quickstart',
    icon: 'flash-outline',
    title: 'Quick Start Guide',
    summary: '3-step workflow from camera capture to coaching report',
    items: [
      {
        heading: '1. Pick a Camera Angle',
        body: 'Select Side View for stride mechanics & foot strike, Front View for pelvic drop & knee valgus, or Rear View for spine & hip alignment.',
      },
      {
        heading: '2. Position Athlete (3–5m)',
        body: 'Place the phone on a tripod or stable surface at hip height so the runner stays head-to-toe inside the frame for 3–5 full strides.',
      },
      {
        heading: '3. Record & Inspect',
        body: 'Tap Record (720p+ at 30 FPS, up to 60s). StrideAI automatically scores your form, links AI coaching drills, and opens frame-by-frame replay.',
      },
    ],
  },
  {
    id: 'angles',
    icon: 'videocam-outline',
    title: 'Camera Placement & Angles',
    summary: 'Optimal distance, lighting, and tracked biomechanical planes',
    items: [
      {
        heading: 'Side View (Sagittal Plane)',
        body: 'Place camera 90° perpendicular to the running path at 3–5m. Tracks Torso Lean, Knee Flexion, Hip Extension, Foot Strike, Overstriding, Cadence, and Vertical Oscillation.',
      },
      {
        heading: 'Front View (Frontal Plane)',
        body: 'Place camera directly ahead of the athlete. Tracks Head/Shoulder Tilt, Arm Crossover, Pelvic Drop, and Dynamic Knee Valgus.',
      },
      {
        heading: 'Rear View (Posterior Plane)',
        body: 'Place camera directly behind the athlete. Tracks Spine Alignment, Pelvic Rotation, Foot Crossover, and Left–Right Leg Symmetry.',
      },
      {
        heading: 'Lighting & Attire',
        body: 'Record in bright outdoor daylight or evenly lit indoor spaces. Fitted athletic wear improves landmark tracking accuracy.',
      },
    ],
  },
  {
    id: 'scoring',
    icon: 'speedometer-outline',
    title: 'Understanding Your Score',
    summary: 'How StrideAI calculates 0–100 telemetry ratings',
    items: [
      {
        heading: 'Category Subscores',
        body: 'Runs are evaluated across Posture, Stability, Symmetry, Foot Strike, and Efficiency against peer-reviewed running biomechanics literature.',
      },
      {
        heading: 'Score Tiers',
        body: '90–100: Excellent • 75–89: Good • 60–74: Fair • 40–59: Needs Work • <40: Poor. Metrics inside optimal ranges score 90–100.',
      },
      {
        heading: 'Actionable Coaching',
        body: 'Each flagged deviation links directly to the worst gait frame and includes targeted strength or cadence drills.',
      },
    ],
  },
  {
    id: 'replay',
    icon: 'analytics-outline',
    title: 'Interactive Replay & Joint Inspector',
    summary: 'Frame stepping, slow motion, overlays, and gait events',
    items: [
      {
        heading: 'Precision Controls',
        body: 'Use ±1 and ±5 frame stepping, scrubbable timeline, and 0.25x / 0.5x / 1.0x slow-motion speeds.',
      },
      {
        heading: 'Visual Overlays',
        body: 'Toggle Skeleton, Joint Angles, Center of Mass (de Leva model), Stride Path, and Pelvic/Shoulder alignment lines.',
      },
      {
        heading: 'Tap Any Joint',
        body: 'Tap Head, Shoulders, Pelvis, Hip, Knee, or Ankle during replay to compare live angles against recommended clinical ranges.',
      },
    ],
  },
  {
    id: 'reports',
    icon: 'document-text-outline',
    title: 'History, Comparison & PDF Reports',
    summary: 'Sync playback, long-term trends, and clinical exports',
    items: [
      {
        heading: 'Compare Runs',
        body: 'Open History → Compare to play Run A vs Run B side by side and inspect angle, symmetry, and score deltas.',
      },
      {
        heading: 'PDF Export',
        body: 'Generate and share a formatted biomechanics PDF report with scores, key insights, and drills straight from the Score screen.',
      },
    ],
  },
];

export function ManualScreen({ navigation }) {
  const { colors, spacing, radii } = useTheme();
  const [openId, setOpenId] = useState('quickstart');
  const canGoBack = Boolean(navigation?.canGoBack?.());

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg, gap: spacing.md }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <BrandLogo size={36} showWordmark showTagline />
          {canGoBack ? (
            <Pressable
              onPress={() => navigation.goBack()}
              style={[
                styles.closeBtn,
                { backgroundColor: colors.surfaceSubtle, borderColor: colors.border, borderRadius: radii.md },
              ]}
              accessibilityLabel="Close manual"
            >
              <Ionicons name="close" size={20} color={colors.textPrimary} />
            </Pressable>
          ) : (
            <Badge label="USER MANUAL" variant="info" />
          )}
        </View>

        <Text variant="h2" style={{ marginTop: spacing.xs }}>
          Athlete & Coach Manual
        </Text>
        <Text variant="bodySmall" color="secondary">
          Everything you need to capture clean footage and interpret biomechanics telemetry.
        </Text>

        <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
          {MANUAL_SECTIONS.map((section) => {
            const expanded = openId === section.id;
            return (
              <Card
                key={section.id}
                elevated={expanded}
                onPress={() => setOpenId(expanded ? null : section.id)}
                style={{
                  borderColor: expanded ? colors.primary : colors.border,
                }}
              >
                <View style={styles.sectionHeader}>
                  <View
                    style={[
                      styles.iconWrap,
                      {
                        backgroundColor: expanded ? colors.primarySubtle : colors.surfaceSubtle,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <Ionicons
                      name={section.icon}
                      size={20}
                      color={expanded ? colors.primary : colors.textSecondary}
                    />
                  </View>

                  <View style={styles.sectionTitleWrap}>
                    <Text variant="h4">{section.title}</Text>
                    <Text variant="caption" color="secondary" numberOfLines={1}>
                      {section.summary}
                    </Text>
                  </View>

                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={colors.textMuted}
                  />
                </View>

                {expanded ? (
                  <View style={[styles.sectionBody, { borderTopColor: colors.border, marginTop: spacing.md, paddingTop: spacing.md, gap: spacing.md }]}>
                    {section.items.map((item) => (
                      <View key={item.heading}>
                        <Text variant="bodySmall" style={{ fontWeight: '700', color: colors.textPrimary }}>
                          {item.heading}
                        </Text>
                        <Text variant="bodySmall" color="secondary" style={{ marginTop: 3, lineHeight: 20 }}>
                          {item.body}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </Card>
            );
          })}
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
  closeBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sectionTitleWrap: {
    flex: 1,
    paddingRight: 8,
  },
  sectionBody: {
    borderTopWidth: 1,
  },
});

export default ManualScreen;

