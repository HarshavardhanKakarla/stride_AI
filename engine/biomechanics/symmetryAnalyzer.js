/**
 * @fileoverview Left-Right Running Symmetry Analyzer using Robinson Symmetry Index (SI).
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';
import { getKneeFlexion } from './angleCalculator';
import { estimateStepLength } from './strideLengthEstimator';

/**
 * Computes Robinson Symmetry Index (%):
 * SI = |L - R| / (0.5 * (L + R)) * 100.
 * 0% = perfect symmetry.
 *
 * @param {number} leftValue
 * @param {number} rightValue
 * @returns {number} Symmetry index in percent [0, 200]
 */
export function calculateSymmetryIndex(leftValue, rightValue) {
  const mean = 0.5 * (Math.abs(leftValue) + Math.abs(rightValue));
  if (mean < 1e-6) return 0;
  const si = (Math.abs(leftValue - rightValue) / mean) * 100;
  return Math.round(si * 10) / 10;
}

/**
 * Analyzes arm swing amplitude symmetry between left and right wrists.
 *
 * @param {Array<{landmarks:Array}>} landmarkFrames
 * @returns {{symmetryIndex:number, asymmetryPercent:number, leftAmplitude:number, rightAmplitude:number}}
 */
export function analyzeArmSwingSymmetry(landmarkFrames) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
    return { symmetryIndex: 0, asymmetryPercent: 0, leftAmplitude: 0, rightAmplitude: 0 };
  }

  let lMin = Infinity, lMax = -Infinity;
  let rMin = Infinity, rMax = -Infinity;

  for (const frame of landmarkFrames) {
    const lw = frame.landmarks?.[LandmarkIndex.LEFT_WRIST];
    const rw = frame.landmarks?.[LandmarkIndex.RIGHT_WRIST];
    if (lw) {
      lMin = Math.min(lMin, lw.y);
      lMax = Math.max(lMax, lw.y);
    }
    if (rw) {
      rMin = Math.min(rMin, rw.y);
      rMax = Math.max(rMax, rw.y);
    }
  }

  const leftAmplitude = Number.isFinite(lMin) ? Math.max(0, lMax - lMin) : 0;
  const rightAmplitude = Number.isFinite(rMin) ? Math.max(0, rMax - rMin) : 0;
  const si = calculateSymmetryIndex(leftAmplitude, rightAmplitude);

  return {
    symmetryIndex: si,
    asymmetryPercent: si,
    leftAmplitude: Math.round(leftAmplitude * 1000) / 1000,
    rightAmplitude: Math.round(rightAmplitude * 1000) / 1000,
  };
}

/**
 * Analyzes step length symmetry across left and right foot contact events.
 *
 * @param {Array<{frameIndex:number, landmarks:Array}>} landmarkFrames
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @returns {{symmetryIndex:number, leftAvgStep:number, rightAvgStep:number}}
 */
export function analyzeStepLengthSymmetry(landmarkFrames, gaitEvents) {
  if (!Array.isArray(landmarkFrames) || !Array.isArray(gaitEvents)) {
    return { symmetryIndex: 0, leftAvgStep: 0, rightAvgStep: 0 };
  }

  const frameMap = new Map(landmarkFrames.map((f, idx) => [f.frameIndex ?? idx, f]));
  const leftSteps = [];
  const rightSteps = [];

  for (const evt of gaitEvents) {
    const frame = frameMap.get(evt.frameIndex);
    if (!frame?.landmarks) continue;
    const step = estimateStepLength(frame.landmarks);
    if (evt.type === 'left_contact') leftSteps.push(step);
    if (evt.type === 'right_contact') rightSteps.push(step);
  }

  const leftAvg = leftSteps.length ? leftSteps.reduce((s, v) => s + v, 0) / leftSteps.length : 0;
  const rightAvg = rightSteps.length ? rightSteps.reduce((s, v) => s + v, 0) / rightSteps.length : 0;

  return {
    symmetryIndex: calculateSymmetryIndex(leftAvg, rightAvg),
    leftAvgStep: Math.round(leftAvg * 100) / 100,
    rightAvgStep: Math.round(rightAvg * 100) / 100,
  };
}

/**
 * Analyzes knee range-of-motion symmetry between left and right legs.
 *
 * @param {Array<{landmarks:Array}>} landmarkFrames
 * @returns {{symmetryIndex:number, leftRom:number, rightRom:number}}
 */
export function analyzeLegSymmetry(landmarkFrames) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
    return { symmetryIndex: 0, leftRom: 0, rightRom: 0 };
  }

  let lMin = 180, lMax = 0, rMin = 180, rMax = 0;
  for (const frame of landmarkFrames) {
    if (!frame.landmarks) continue;
    const lk = getKneeFlexion(frame.landmarks, 'left');
    const rk = getKneeFlexion(frame.landmarks, 'right');
    lMin = Math.min(lMin, lk);
    lMax = Math.max(lMax, lk);
    rMin = Math.min(rMin, rk);
    rMax = Math.max(rMax, rk);
  }

  const leftRom = Math.max(0, lMax - lMin);
  const rightRom = Math.max(0, rMax - rMin);

  return {
    symmetryIndex: calculateSymmetryIndex(leftRom, rightRom),
    leftRom: Math.round(leftRom * 10) / 10,
    rightRom: Math.round(rightRom * 10) / 10,
  };
}

/**
 * Analyzes lateral foot placement symmetry relative to hip midline (for front/rear view).
 *
 * @param {Array<{landmarks:Array}>} landmarkFrames
 * @returns {{symmetryIndex:number, leftOffset:number, rightOffset:number}}
 */
export function analyzeFootPlacementSymmetry(landmarkFrames) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
    return { symmetryIndex: 0, leftOffset: 0, rightOffset: 0 };
  }

  let leftSum = 0;
  let rightSum = 0;
  let count = 0;

  for (const frame of landmarkFrames) {
    const lm = frame.landmarks;
    if (!lm) continue;
    const lh = lm[LandmarkIndex.LEFT_HIP];
    const rh = lm[LandmarkIndex.RIGHT_HIP];
    const la = lm[LandmarkIndex.LEFT_ANKLE];
    const ra = lm[LandmarkIndex.RIGHT_ANKLE];
    if (!lh || !rh || !la || !ra) continue;

    const midX = (lh.x + rh.x) / 2;
    leftSum += Math.abs(la.x - midX);
    rightSum += Math.abs(ra.x - midX);
    count++;
  }

  if (count === 0) return { symmetryIndex: 0, leftOffset: 0, rightOffset: 0 };
  const leftOffset = leftSum / count;
  const rightOffset = rightSum / count;

  return {
    symmetryIndex: calculateSymmetryIndex(leftOffset, rightOffset),
    leftOffset: Math.round(leftOffset * 1000) / 1000,
    rightOffset: Math.round(rightOffset * 1000) / 1000,
  };
}

