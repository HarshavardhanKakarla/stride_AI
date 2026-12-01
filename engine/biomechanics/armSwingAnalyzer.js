/**
 * @fileoverview Arm swing amplitude, symmetry, and midline crossover analyzer.
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';

/**
 * Measures wrist vertical swing amplitude for a given side.
 *
 * @param {Array<{landmarks:Array}>} landmarkFrames
 * @param {'left'|'right'} [side='left']
 * @returns {number}
 */
export function measureSwingAmplitude(landmarkFrames, side = 'left') {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) return 0;
  const wristIdx = side === 'left' ? LandmarkIndex.LEFT_WRIST : LandmarkIndex.RIGHT_WRIST;

  let minY = Infinity;
  let maxY = -Infinity;
  for (const frame of landmarkFrames) {
    const w = frame.landmarks?.[wristIdx];
    if (w) {
      minY = Math.min(minY, w.y);
      maxY = Math.max(maxY, w.y);
    }
  }

  if (!Number.isFinite(minY)) return 0;
  return Math.round((maxY - minY) * 1000) / 1000;
}

/**
 * Detects whether either wrist crosses the body midline (for front/rear views).
 *
 * @param {Array<{landmarks:Array}>} landmarkFrames
 * @returns {{detected:boolean, crossoverCount:number, side:'left'|'right'|'both'|null}}
 */
export function detectCrossover(landmarkFrames) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
    return { detected: false, crossoverCount: 0, side: null };
  }

  let leftCross = 0;
  let rightCross = 0;

  for (const frame of landmarkFrames) {
    const lm = frame.landmarks;
    if (!lm) continue;
    const ls = lm[LandmarkIndex.LEFT_SHOULDER];
    const rs = lm[LandmarkIndex.RIGHT_SHOULDER];
    const lw = lm[LandmarkIndex.LEFT_WRIST];
    const rw = lm[LandmarkIndex.RIGHT_WRIST];
    if (!ls || !rs || !lw || !rw) continue;

    const midX = (ls.x + rs.x) / 2;
    // If left shoulder is on viewer's right (facing camera), left wrist crossing means lw.x < midX
    const leftIsRightOnScreen = ls.x > rs.x;
    if (leftIsRightOnScreen) {
      if (lw.x < midX - 0.02) leftCross++;
      if (rw.x > midX + 0.02) rightCross++;
    } else {
      if (lw.x > midX + 0.02) leftCross++;
      if (rw.x < midX - 0.02) rightCross++;
    }
  }

  const total = leftCross + rightCross;
  let side = null;
  if (leftCross > 2 && rightCross > 2) side = 'both';
  else if (leftCross > 2) side = 'left';
  else if (rightCross > 2) side = 'right';

  return {
    detected: side !== null,
    crossoverCount: total,
    side,
  };
}

/**
 * Computes ratio of left to right arm swing amplitude (1.0 = balanced).
 *
 * @param {number} leftAmplitude
 * @param {number} rightAmplitude
 * @returns {number}
 */
export function getArmSwingRatio(leftAmplitude, rightAmplitude) {
  const maxVal = Math.max(leftAmplitude, rightAmplitude);
  if (maxVal <= 1e-6) return 1;
  return Math.round((Math.min(leftAmplitude, rightAmplitude) / maxVal) * 100) / 100;
}

/**
 * Full arm swing analysis combining amplitude, ratio, and crossover.
 *
 * @param {Array<{landmarks:Array}>} landmarkFrames
 * @returns {object}
 */
export function analyzeArmSwing(landmarkFrames) {
  const leftAmplitude = measureSwingAmplitude(landmarkFrames, 'left');
  const rightAmplitude = measureSwingAmplitude(landmarkFrames, 'right');
  const ratio = getArmSwingRatio(leftAmplitude, rightAmplitude);
  const crossover = detectCrossover(landmarkFrames);

  return {
    leftAmplitude,
    rightAmplitude,
    ratio,
    symmetryPercent: Math.round(ratio * 100),
    crossoverDetected: crossover.detected,
    crossoverSide: crossover.side,
    crossoverCount: crossover.crossoverCount,
  };
}

