/**
 * @fileoverview Frame processor helper validating 33-point MediaPipe landmarks and computing confidence.
 */

import { validateLandmarks } from '../../../engine/pose/landmarkProcessor';
import { getOverallConfidence } from '../../../engine/pose/confidenceFilter';

/**
 * Processes a raw 33-point landmark array from MediaPipe into screen-space landmarks + body detection checks.
 *
 * @param {Array} rawLandmarks
 * @returns {{landmarks:Array, confidence:number, fullBodyDetected:boolean, warnings:string[]}}
 */
export function processPoseFrame(rawLandmarks) {
  if (!Array.isArray(rawLandmarks) || rawLandmarks.length < 33) {
    return {
      landmarks: [],
      confidence: 0,
      fullBodyDetected: false,
      warnings: ['Position full body in frame'],
    };
  }

  const landmarks = rawLandmarks.map((lm, index) => ({
    index: lm?.index ?? index,
    x: Number.isFinite(lm?.x) ? Math.max(0, Math.min(1, lm.x)) : 0,
    y: Number.isFinite(lm?.y) ? Math.max(0, Math.min(1, lm.y)) : 0,
    z: Number.isFinite(lm?.z) ? lm.z : 0,
    visibility: Number.isFinite(lm?.visibility)
      ? lm.visibility
      : Number.isFinite(lm?.score)
      ? lm.score
      : 0.9,
  }));

  const validation = validateLandmarks(landmarks, {
    minVisibility: 0.3,
    minValidRatio: 0.55,
    requireEssential: true,
  });
  const confidenceSummary = getOverallConfidence(landmarks, { keyOnly: true, threshold: 0.5 });
  const confidence = confidenceSummary.overall || validation.confidence || 0;

  const warnings = [];
  if (!validation.valid) warnings.push('Body Partially Visible');
  if (confidence < 0.55) warnings.push('Poor Lighting');

  return {
    landmarks,
    confidence,
    fullBodyDetected: validation.valid && confidence >= 0.6,
    warnings,
  };
}
