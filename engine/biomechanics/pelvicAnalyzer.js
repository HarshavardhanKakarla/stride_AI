/**
 * @fileoverview Pelvic drop, pelvic rotation, and pelvic stability analyzer.
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';

/**
 * Computes instantaneous pelvic tilt angle in degrees.
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {number}
 */
function getHipTiltDegrees(landmarks) {
  const lh = landmarks?.[LandmarkIndex.LEFT_HIP];
  const rh = landmarks?.[LandmarkIndex.RIGHT_HIP];
  if (!lh || !rh) return 0;
  const dx = Math.abs(rh.x - lh.x);
  const dy = rh.y - lh.y;
  if (dx < 1e-6) return 0;
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

/**
 * Finds the frame with maximum pelvic drop.
 *
 * @param {Array<{frameIndex:number, landmarks:Array}>} landmarkFrames
 * @returns {{frameIndex:number, maxDrop:number, side:'left'|'right'}}
 */
export function getWorstPelvicDropFrame(landmarkFrames) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
    return { frameIndex: 0, maxDrop: 0, side: 'left' };
  }

  let maxDrop = 0;
  let worstFrame = 0;
  let side = 'left';

  for (let i = 0; i < landmarkFrames.length; i++) {
    const f = landmarkFrames[i];
    if (!f.landmarks) continue;
    const tilt = getHipTiltDegrees(f.landmarks);
    const absTilt = Math.abs(tilt);
    if (absTilt > maxDrop) {
      maxDrop = absTilt;
      worstFrame = f.frameIndex ?? i;
      side = tilt >= 0 ? 'right' : 'left';
    }
  }

  return {
    frameIndex: worstFrame,
    maxDrop: Math.round(maxDrop * 10) / 10,
    side,
  };
}

/**
 * Converts a sequence of pelvic drop measurements to a 0-100 stability score.
 *
 * @param {number[]} dropValues
 * @returns {number}
 */
export function getPelvicStabilityScore(dropValues) {
  if (!Array.isArray(dropValues) || dropValues.length === 0) return 100;
  const avg = dropValues.reduce((s, v) => s + Math.abs(v), 0) / dropValues.length;
  return Math.max(0, Math.min(100, Math.round(100 - avg * 6)));
}

/**
 * Analyzes pelvic drop across frames and gait events.
 *
 * @param {Array<{frameIndex:number, landmarks:Array}>} landmarkFrames
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} [gaitEvents]
 * @returns {{maxDrop:number, avgDrop:number, side:'left'|'right', frameIndex:number, stabilityScore:number}}
 */
export function analyzePelvicDrop(landmarkFrames, gaitEvents = []) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
    return { maxDrop: 0, avgDrop: 0, side: 'left', frameIndex: 0, stabilityScore: 100 };
  }

  const tilts = landmarkFrames
    .filter((f) => f.landmarks && f.landmarks.length >= 33)
    .map((f) => Math.abs(getHipTiltDegrees(f.landmarks)));

  const worst = getWorstPelvicDropFrame(landmarkFrames);
  const avgDrop = tilts.length
    ? Math.round((tilts.reduce((s, v) => s + v, 0) / tilts.length) * 10) / 10
    : 0;

  return {
    maxDrop: worst.maxDrop,
    avgDrop,
    side: worst.side,
    frameIndex: worst.frameIndex,
    stabilityScore: getPelvicStabilityScore(tilts),
    eventCount: gaitEvents.length,
  };
}

/**
 * Estimates transverse-plane pelvic rotation from z-depth difference of left/right hips.
 *
 * @param {Array<{landmarks:Array}>} landmarkFrames
 * @returns {{maxRotationDeg:number, avgRotationDeg:number}}
 */
export function analyzePelvicRotation(landmarkFrames) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
    return { maxRotationDeg: 0, avgRotationDeg: 0 };
  }

  const rotations = [];
  for (const frame of landmarkFrames) {
    const lh = frame.landmarks?.[LandmarkIndex.LEFT_HIP];
    const rh = frame.landmarks?.[LandmarkIndex.RIGHT_HIP];
    if (!lh || !rh) continue;
    const dx = Math.abs(rh.x - lh.x);
    const dz = Math.abs((rh.z || 0) - (lh.z || 0));
    if (dx > 1e-6) {
      rotations.push((Math.atan2(dz, dx) * 180) / Math.PI);
    }
  }

  if (rotations.length === 0) return { maxRotationDeg: 0, avgRotationDeg: 0 };
  return {
    maxRotationDeg: Math.round(Math.max(...rotations) * 10) / 10,
    avgRotationDeg: Math.round((rotations.reduce((s, v) => s + v, 0) / rotations.length) * 10) / 10,
  };
}

