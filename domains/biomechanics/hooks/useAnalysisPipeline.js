/**
 * @fileoverview Orchestrates the end-to-end biomechanics analysis pipeline:
 * video frame extraction -> MediaPipe pose estimation -> smoothing -> gait detection -> view analysis -> scoring -> coaching -> SQLite persistence.
 */

import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import * as FileSystem from 'expo-file-system';
import { useBiomechanicsStore } from '../store/biomechanicsStore';
import { extractFramesFromVideo } from '../../../engine/frame/frameExtractor';
import { loadFrameBase64 } from '../../../platform/filesystem/frameStorage';
import { processPoseFrame } from '../../pose/workers/poseWorker';
import { smoothLandmarkSequence } from '../../../engine/pose/landmarkSmoother';
import { detectGaitPhases } from '../../../engine/biomechanics/gaitAnalyzer';
import { analyzeSideView } from '../../../engine/biomechanics/viewSpecific/sideViewAnalysis';
import { analyzeFrontView } from '../../../engine/biomechanics/viewSpecific/frontViewAnalysis';
import { analyzeRearView } from '../../../engine/biomechanics/viewSpecific/rearViewAnalysis';
import { scoreSideView, scoreFrontView, scoreRearView } from '../../../engine/scoring/viewScorer';
import { generateFeedback } from '../../../engine/coaching/feedbackGenerator';
import { getScoreBand } from '../../../contracts/ScoreContract';
import { createRun } from '../../../platform/database/repositories/runRepository';
import { saveAnalysis } from '../../../platform/database/repositories/analysisRepository';
import { bulkInsertLandmarks } from '../../../platform/database/repositories/landmarkRepository';

async function extractVideoLandmarks(videoUri, durationMs, poseBridgeRef, onProgress) {
  if (!videoUri || videoUri === 'local://session' || !poseBridgeRef?.current) {
    return [];
  }

  onProgress(0.08, 'Initializing on-device MediaPipe Pose AI...');
  const ready = await poseBridgeRef.current.waitUntilReady(12000);
  if (!ready) {
    return [];
  }

  const safeDuration = Math.max(1500, durationMs || 3000);
  const targetFps = safeDuration > 15000 ? 4 : 8;
  onProgress(0.14, 'Extracting running video keyframes...');
  const extracted = await extractFramesFromVideo(videoUri, safeDuration, targetFps, 45);
  if (!extracted.length) return [];

  const detectedFrames = [];
  for (let i = 0; i < extracted.length; i++) {
    const item = extracted[i];
    const pct = 0.16 + ((i + 1) / extracted.length) * 0.22;
    onProgress(pct, `Detecting 33-point skeleton (${i + 1}/${extracted.length})...`);

    try {
      const base64 = await loadFrameBase64(item.uri);
      if (base64) {
        const rawLandmarks = await poseBridgeRef.current.detectImageBase64(base64, 4500);
        if (Array.isArray(rawLandmarks) && rawLandmarks.length >= 33) {
          const processed = processPoseFrame(rawLandmarks);
          detectedFrames.push({
            frameIndex: detectedFrames.length,
            timestampMs: item.timestampMs,
            confidence: processed.confidence,
            landmarks: processed.landmarks,
          });
        }
      }
    } catch {
      // Skip unreadable frame cleanly
    } finally {
      if (item.uri) {
        FileSystem.deleteAsync?.(item.uri, { idempotent: true })?.catch?.(() => {});
      }
    }
  }

  return detectedFrames;
}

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
    async ({
      videoUri = '',
      durationMs = 0,
      cameraAngle = 'side',
      landmarkFrames = [],
      fps = 30,
      poseBridgeRef = null,
    }) => {
      try {
        const runId = uuidv4();
        setProgress(0.05, 'Preparing recorded video...');

        let sourceFrames = Array.isArray(landmarkFrames) ? landmarkFrames : [];
        if (videoUri && videoUri !== 'local://session' && sourceFrames.length < 8 && poseBridgeRef) {
          const videoFrames = await extractVideoLandmarks(
            videoUri,
            durationMs,
            poseBridgeRef,
            setProgress
          );
          if (videoFrames.length > 0) {
            sourceFrames = videoFrames;
          }
        }

        const effectiveFps =
          sourceFrames.length > 1 && durationMs > 0
            ? Math.max(4, Math.min(30, Math.round((sourceFrames.length / durationMs) * 1000)))
            : fps;

        setProgress(0.42, 'Smoothing 33-point landmark sequence...');
        const smoothed = smoothLandmarkSequence(sourceFrames, { fps: effectiveFps }).map((f, idx) => ({
          ...f,
          frameIndex: f.frameIndex ?? idx,
          timestampMs: f.timestampMs ?? Math.round((idx / effectiveFps) * 1000),
        }));

        setProgress(0.58, 'Detecting gait phases & foot contacts...');
        const events = detectGaitPhases(smoothed);

        setProgress(0.72, `Running ${cameraAngle}-view biomechanics engine...`);
        let analysis;
        let scores;
        if (cameraAngle === 'front') {
          analysis = analyzeFrontView(smoothed, events, { fps: effectiveFps });
          scores = scoreFrontView(analysis);
        } else if (cameraAngle === 'rear') {
          analysis = analyzeRearView(smoothed, events, { fps: effectiveFps });
          scores = scoreRearView(analysis);
        } else {
          analysis = analyzeSideView(smoothed, events, { fps: effectiveFps });
          scores = scoreSideView(analysis);
        }

        setProgress(0.84, 'Generating explainable AI coaching feedback...');
        const feedback = generateFeedback(analysis, scores);

        setProgress(0.94, 'Saving telemetry to local database...');
        try {
          await createRun({
            id: runId,
            videoUri: videoUri || 'local://session',
            cameraAngle,
            durationMs,
            fps: effectiveFps,
            status: 'analyzed',
            overallScore: scores.overall,
          });
          if (smoothed.length > 0) {
            await bulkInsertLandmarks(runId, smoothed);
          }

          const scoreRecord = {
            id: uuidv4(),
            runId,
            overallScore: scores.overall,
            band: getScoreBand(scores.overall),
            categories: Object.entries(scores.categories || {}).map(([category, val]) => ({
              category,
              label: category,
              score: val,
              weight: 0.2,
              summary: `${category}: ${val}/100`,
            })),
          };

          const feedbackRecords = (feedback || []).map((item, idx) => ({
            id: item.id ? `${runId}_${item.id}` : uuidv4(),
            runId,
            metricKey: item.category || 'general',
            category: item.category || 'posture',
            severity: item.severity || 'info',
            title: item.title || 'Form Insight',
            explanation: item.message || '',
            cue: item.evidence || '',
            priority: idx + 1,
            drill: item.drill
              ? { id: item.id, name: item.drill, prescription: '', instruction: item.drill }
              : null,
            relatedFrameIndices: typeof item.frameIndex === 'number' ? [item.frameIndex] : [],
          }));

          await saveAnalysis({
            runId,
            frameCount: smoothed.length,
            events: (analysis.events || []).map((evt, idx) => ({
              id: evt.id || `${runId}_evt_${idx}`,
              runId,
              type: evt.type,
              side: evt.side || 'bilateral',
              frameIndex: evt.frameIndex ?? 0,
              timestampMs: evt.timestampMs ?? 0,
              confidence: evt.confidence ?? 0.9,
            })),
            score: scoreRecord,
            feedback: feedbackRecords,
          });
        } catch {
          // Continue in-memory if SQLite is unavailable in isolated test environments
        }

        const fullResult = {
          runId,
          videoUri,
          durationMs,
          fps: effectiveFps,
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
