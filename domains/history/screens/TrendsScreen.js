/**
 * @fileoverview Longitudinal performance trends screen with Victory Native charts.
 */

import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeScreen, Text, Card, useTheme } from '../../../platform/design';
import { TrendChart } from '../components/TrendChart';
import { useTrends } from '../hooks/useTrends';

export function TrendsScreen() {
  const { colors, spacing } = useTheme();
  const { scoreTrend, cadenceTrend, symmetryTrend, totalRuns, avgScore } = useTrends();

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.lg, gap: spacing.md }]}>
        <Text variant="h1">Performance Trends</Text>

        <Card elevated>
          <Text variant="caption" color="secondary">
            ACROSS {totalRuns} ANALYZED RUNS
          </Text>
          <Text variant="metricValue" color="accent" style={{ marginTop: 4 }}>
            {avgScore} AVG SCORE
          </Text>
        </Card>

        <TrendChart title="Overall Score Trend" data={scoreTrend} color={colors.primary} />
        <TrendChart title="Cadence Trend" data={cadenceTrend} color={colors.accent} unit=" spm" />
        <TrendChart title="Symmetry Trend" data={symmetryTrend} color={colors.info} unit="%" />
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
});

export default TrendsScreen;

