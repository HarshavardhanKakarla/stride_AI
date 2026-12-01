/**
 * @fileoverview Analysis screen showing pipeline progress and biomechanics summary.
 */

import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeScreen, Text, Button, useTheme } from '../../../platform/design';
import { AnalysisProgress } from '../components/AnalysisProgress';
import { MetricsOverview } from '../components/MetricsOverview';
import { GaitPhaseTimeline } from '../components/GaitPhaseTimeline';
import { useAnalysisPipeline } from '../hooks/useAnalysisPipeline';
import { useMetrics } from '../hooks/useMetrics';

export function AnalysisScreen({ navigation, route }) {
  const { spacing } = useTheme();
  const params = route?.params || {};
  const { status, progress, currentStep, analysisResult, error, runPipeline } = useAnalysisPipeline();
  const metrics = useMetrics(analysisResult);

  useEffect(() => {
    if (params.landmarkFrames || params.videoUri) {
      runPipeline({
        videoUri: params.videoUri || '',
        durationMs: params.durationMs || 3000,
        cameraAngle: params.cameraAngle || 'side',
        landmarkFrames: params.landmarkFrames || [],
      });
    }
  }, [params.videoUri, params.durationMs, params.cameraAngle, params.landmarkFrames, runPipeline]);

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}>
        <Text variant="h1">Biomechanics Analysis</Text>
        <Text variant="bodySmall" color="secondary" style={{ marginTop: 4, marginBottom: spacing.lg }}>
          {(params.cameraAngle || 'side').toUpperCase()} VIEW PIPELINE
        </Text>

        {status === 'processing' || status === 'idle' ? (
          <AnalysisProgress progress={progress} currentStep={currentStep} />
        ) : null}

        {status === 'error' ? (
          <Text variant="body" color="critical">
            {error || 'Unable to complete analysis.'}
          </Text>
        ) : null}

        {status === 'complete' && analysisResult ? (
          <View style={{ gap: spacing.lg }}>
            <MetricsOverview metrics={metrics} />

            <GaitPhaseTimeline
              events={analysisResult.events}
              onSelectEvent={(evt) =>
                navigation?.navigate('Replay', {
                  runId: analysisResult.runId,
                  videoUri: analysisResult.videoUri,
                  landmarkFrames: analysisResult.landmarkFrames,
                  events: analysisResult.events,
                  initialFrame: evt.frameIndex,
                })
              }
            />

            <View style={{ gap: spacing.sm }}>
              <Button
                title="View Overall Score"
                onPress={() => navigation?.navigate('Score', { analysisResult })}
                fullWidth
                size="lg"
              />
              <Button
                title="Open Interactive Replay"
                variant="accent"
                onPress={() =>
                  navigation?.navigate('Replay', {
                    runId: analysisResult.runId,
                    videoUri: analysisResult.videoUri,
                    landmarkFrames: analysisResult.landmarkFrames,
                    events: analysisResult.events,
                  })
                }
                fullWidth
              />
              <Button
                title="View AI Coaching"
                variant="secondary"
                onPress={() =>
                  navigation?.navigate('Coaching', {
                    feedback: analysisResult.feedback,
                    runId: analysisResult.runId,
                  })
                }
                fullWidth
              />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
  },
});

export default AnalysisScreen;

