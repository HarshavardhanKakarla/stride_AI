/**
 * @fileoverview Worklet/native frame processor wrapper for MediaPipe Pose Landmarker.
 * In production dev builds, delegates to native PoseLandmarker module via VisionCamera frame processor.
 */

import { normalizeLandmarks, validateLandmarks } from '../../../engine/pose/landmarkProcessor';
import { getOverallConfidence } from '../../../engine/pose/confidenceFilter';

/**
 * Processes a raw landmark array from MediaPipe into normalized landmarks + body detection checks.
 *
 * @param {Array} rawLandmarks
 * @returns {{landmarks:Array, confidence:number, fullBodyDetected:boolean, warnings:string[]}}
 */
export function processPoseFrame(rawLandmarks) {
  if (!Array.isArray(rawLandmarks) || rawLandmarks.length === 0) {
    return {
      landmarks: [],
      confidence: 0,
      fullBodyDetected: false,
      warnings: ['Body Partially Visible'],
    };
  }

  const landmarks = normalizeLandmarks(rawLandmarks);
  const validation = validateLandmarks(landmarks);
  const confidence = getOverallConfidence(landmarks);

  const warnings = [];
  if (!validation.valid) warnings.push('Body Partially Visible');
  if (confidence < 0.55) warnings.push('Poor Lighting');

  return {
    landmarks,
    confidence,
    fullBodyDetected: validation.valid && confidence >= 0.65,
    warnings,
  };
}

