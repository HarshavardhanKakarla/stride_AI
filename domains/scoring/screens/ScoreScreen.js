/**
 * @fileoverview Score dashboard screen displaying Overall Score, Angle Scores, and Subscores.
 */

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeScreen, Text, Button, useTheme } from '../../../platform/design';
import { OverallScore } from '../components/OverallScore';
import { AngleScores } from '../components/AngleScores';
import { SubscoreBreakdown } from '../components/SubscoreBreakdown';
import { ScoreExplanation } from '../components/ScoreExplanation';
import { useScores } from '../hooks/useScores';

export function ScoreScreen({ navigation, route }) {
  const { spacing } = useTheme();
  const analysisResult = route?.params?.analysisResult || null;
  const scores = useScores(analysisResult);

  if (!scores) {
    return (
      <SafeScreen style={styles.centered}>
        <Text variant="body" color="secondary">
          No score telemetry available yet.
        </Text>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.lg, gap: spacing.md }]}>
        <Text variant="h1">StrideAI Score</Text>

        <OverallScore score={scores.overall} cameraAngle={analysisResult?.cameraAngle || 'side'} />

        <AngleScores
          sideView={scores.sideView}
          frontView={scores.frontView}
          rearView={scores.rearView}
        />

        <SubscoreBreakdown categories={scores.categories} />

        <ScoreExplanation overall={scores.overall} />

        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          <Button
            title="View Coaching Feedback"
            onPress={() =>
              navigation?.navigate('Coaching', {
                feedback: analysisResult?.feedback,
                runId: analysisResult?.runId,
              })
            }
            fullWidth
          />
          <Button
            title="Generate PDF Report"
            variant="secondary"
            onPress={() =>
              navigation?.navigate('ReportPreview', {
                analysisResult,
                scores,
              })
            }
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

export default ScoreScreen;

