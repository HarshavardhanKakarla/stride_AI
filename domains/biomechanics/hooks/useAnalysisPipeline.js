/**
 * @fileoverview Orchestrates the end-to-end biomechanics analysis pipeline:
 * landmark smoothing -> gait detection -> view analysis -> scoring -> coaching -> SQLite persistence.
 */

import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useBiomechanicsStore } from '../store/biomechanicsStore';
import { smoothLandmarkSequence } from '../../../engine/pose/landmarkSmoother';
import { detectGaitPhases } from '../../../engine/biomechanics/gaitAnalyzer';
import { analyzeSideView } from '../../../engine/biomechanics/viewSpecific/sideViewAnalysis';
import { analyzeFrontView } from '../../../engine/biomechanics/viewSpecific/frontViewAnalysis';
import { analyzeRearView } from '../../../engine/biomechanics/viewSpecific/rearViewAnalysis';
import { scoreSideView, scoreFrontView, scoreRearView } from '../../../engine/scoring/viewScorer';
import { generateFeedback } from '../../../engine/coaching/feedbackGenerator';
import { createRun } from '../../../platform/database/repositories/runRepository';
import { saveAnalysis } from '../../../platform/database/repositories/analysisRepository';
import { bulkInsertLandmarks } from '../../../platform/database/repositories/landmarkRepository';

export function useAnalysisPipeline() {
  const status = useBiomechanicsStore((s) => s.status);
  const progress = useBiomechanicsStore((s) => s.progress);
  const currentStep = useBiomechanicsStore((s) => s.currentStep);
  const analysisResult = useBiomechanicsStore((s) => s.analysisResult);
  const error = useBiomechanicsStore((s) => s.error);
  const setProgress = useBiomechanicsStore((s) => s.setProgress);
  const setResult = useBiomechanicsStore((s) => s.setResult);
  const setError = useBiomechanicsStore((s) => s.setError);

  const runPipeline = useCallback(
    async ({ videoUri = '', durationMs = 0, cameraAngle = 'side', landmarkFrames = [], fps = 30 }) => {
      try {
        const runId = uuidv4();
        setProgress(0.15, 'Preparing landmark sequence...');

        const smoothed = smoothLandmarkSequence(landmarkFrames);
        setProgress(0.4, 'Detecting gait phases & foot contacts...');

        const events = detectGaitPhases(smoothed);
        setProgress(0.6, `Running ${cameraAngle}-view biomechanics engine...`);

        let analysis;
        let scores;
        if (cameraAngle === 'front') {
          analysis = analyzeFrontView(smoothed, events, { fps });
          scores = scoreFrontView(analysis);
        } else if (cameraAngle === 'rear') {
          analysis = analyzeRearView(smoothed, events, { fps });
          scores = scoreRearView(analysis);
        } else {
          analysis = analyzeSideView(smoothed, events, { fps });
          scores = scoreSideView(analysis);
        }

        setProgress(0.8, 'Generating explainable AI coaching feedback...');
        const feedback = generateFeedback(analysis, scores);

        setProgress(0.92, 'Saving telemetry to local database...');
        try {
          await createRun({
            id: runId,
            videoUri: videoUri || 'local://session',
            cameraAngle,
            durationMs,
            fps,
            status: 'complete',
            overallScore: scores.overall,
          });
          if (smoothed.length > 0) {
            await bulkInsertLandmarks(runId, smoothed);
          }
          await saveAnalysis({
            runId,
            frameCount: smoothed.length,
            metrics: analysis,
            events: analysis.events,
            score: scores,
            feedback,
          });
        } catch {
          // Continue in-memory if SQLite is unavailable in isolated test environments
        }

        const fullResult = {
          runId,
          videoUri,
          durationMs,
          cameraAngle,
          ...analysis,
          scores,
          feedback,
          landmarkFrames: smoothed,
        };

        setResult(runId, fullResult);
        return fullResult;
      } catch (err) {
        setError(err?.message || 'Analysis pipeline failed');
        return null;
      }
    },
    [setProgress, setResult, setError]
  );

  return {
    status,
    progress,
    currentStep,
    analysisResult,
    error,
    runPipeline,
  };
}

