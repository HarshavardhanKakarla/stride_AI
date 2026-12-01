/**
 * @fileoverview Animated pipeline step progress indicator.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, ProgressBar, Text, Badge, useTheme } from '../../../platform/design';

const PIPELINE_STEPS = [
  { threshold: 0.15, label: 'Extracting Video Frames' },
  { threshold: 0.35, label: 'Smoothing 33-Point Landmarks' },
  { threshold: 0.55, label: 'Computing Joint Angles & Gait' },
  { threshold: 0.75, label: 'Calculating Biomechanics Score' },
  { threshold: 0.90, label: 'Generating AI Coaching Feedback' },
  { threshold: 1.0, label: 'Saving Run Telemetry' },
];

export function AnalysisProgress({ progress = 0, currentStep = 'Initializing...' }) {
  const { spacing } = useTheme();
  const pct = Math.round(progress * 100);

  return (
    <Card elevated style={styles.card}>
      <View style={styles.header}>
        <Text variant="h3">Analyzing Form</Text>
        <Badge label={`${pct}%`} variant="info" />
      </View>

      <Text variant="bodySmall" color="secondary" style={{ marginTop: spacing.xs, marginBottom: spacing.md }}>
        {currentStep}
      </Text>

      <ProgressBar progress={progress} height={10} />

      <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
        {PIPELINE_STEPS.map((step) => {
          const done = progress >= step.threshold;
          return (
            <View key={step.label} style={styles.stepRow}>
              <Text variant="bodySmall" color={done ? 'positive' : 'muted'}>
                {done ? '✓' : '○'} {step.label}
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default AnalysisProgress;

