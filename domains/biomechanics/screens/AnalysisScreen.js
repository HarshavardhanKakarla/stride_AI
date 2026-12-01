/**
 * @fileoverview Analysis screen showing MediaPipe extraction, pipeline progress, and biomechanics summary.
 */

import React, { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeScreen, Text, Button, Badge, useTheme } from '../../../platform/design';
import { PoseLandmarkerBridge } from '../../pose';
import { AnalysisProgress } from '../components/AnalysisProgress';
import { MetricsOverview } from '../components/MetricsOverview';
import { GaitPhaseTimeline } from '../components/GaitPhaseTimeline';
import { useAnalysisPipeline } from '../hooks/useAnalysisPipeline';
import { useMetrics } from '../hooks/useMetrics';

export function AnalysisScreen({ navigation, route }) {
  const { spacing } = useTheme();
  const poseBridgeRef = useRef(null);
  const startedRef = useRef(false);
  const params = route?.params || {};
  const { status, progress, currentStep, analysisResult, error, runPipeline } = useAnalysisPipeline();
  const metrics = useMetrics(analysisResult);

  useEffect(() => {
    if (startedRef.current) return;
    if (params.landmarkFrames || params.videoUri) {
      startedRef.current = true;
      runPipeline({
        videoUri: params.videoUri || '',
        durationMs: params.durationMs || 3000,
        cameraAngle: params.cameraAngle || 'side',
        landmarkFrames: params.landmarkFrames || [],
        poseBridgeRef,
      });
    }
  }, [params.videoUri, params.durationMs, params.cameraAngle, params.landmarkFrames, runPipeline]);

  const frameCount = analysisResult?.landmarkFrames?.length || 0;

  return (
    <SafeScreen>
      <PoseLandmarkerBridge ref={poseBridgeRef} />

      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}>
        <Text variant="h1">Biomechanics Analysis</Text>
        <View style={styles.subtitleRow}>
          <Text variant="bodySmall" color="secondary">
            {(params.cameraAngle || 'side').toUpperCase()} VIEW PIPELINE
          </Text>
          {status === 'complete' ? (
            <Badge
              label={frameCount > 0 ? `${frameCount} SKELETON FRAMES` : 'NO POSE DETECTED'}
              variant={frameCount > 0 ? 'positive' : 'warning'}
            />
          ) : null}
        </View>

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
            {frameCount === 0 ? (
              <Text variant="bodySmall" color="warning">
                No full-body skeleton was detected in this clip. Ensure bright lighting, 3–5m distance, and an active internet connection for first-time MediaPipe model initialization.
              </Text>
            ) : null}

            <MetricsOverview metrics={metrics} />

            <GaitPhaseTimeline
              events={analysisResult.events}
              onSelectEvent={(evt) =>
                navigation?.navigate('Replay', {
                  runId: analysisResult.runId,
                  videoUri: analysisResult.videoUri,
                  durationMs: analysisResult.durationMs,
                  fps: analysisResult.fps,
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
                    durationMs: analysisResult.durationMs,
                    fps: analysisResult.fps,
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
  subtitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
});

export default AnalysisScreen;
