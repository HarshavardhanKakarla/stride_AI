/**
 * @fileoverview Posture analyzer for head alignment, torso lean, shoulder level, and pelvic position.
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';
import { getHeadAlignment, getTorsoLean } from './angleCalculator';

/**
 * Analyzes head alignment across frames (degrees from vertical).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {number}
 */
export function analyzeHeadPosition(landmarks) {
  return getHeadAlignment(landmarks);
}

/**
 * Analyzes forward torso lean (degrees from vertical).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {number}
 */
export function analyzeTorsoLean(landmarks) {
  return getTorsoLean(landmarks);
}

/**
 * Analyzes shoulder tilt angle (degrees from horizontal).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {number}
 */
export function analyzeShoulderLevel(landmarks) {
  const ls = landmarks?.[LandmarkIndex.LEFT_SHOULDER];
  const rs = landmarks?.[LandmarkIndex.RIGHT_SHOULDER];
  if (!ls || !rs) return 0;

  const dx = Math.abs(rs.x - ls.x);
  const dy = Math.abs(rs.y - ls.y);
  if (dx < 1e-6) return 0;
  return Math.round(((Math.atan2(dy, dx) * 180) / Math.PI) * 10) / 10;
}

/**
 * Analyzes pelvic tilt angle (degrees from horizontal).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {number}
 */
export function analyzePelvicPosition(landmarks) {
  const lh = landmarks?.[LandmarkIndex.LEFT_HIP];
  const rh = landmarks?.[LandmarkIndex.RIGHT_HIP];
  if (!lh || !rh) return 0;

  const dx = Math.abs(rh.x - lh.x);
  const dy = Math.abs(rh.y - lh.y);
  if (dx < 1e-6) return 0;
  return Math.round(((Math.atan2(dy, dx) * 180) / Math.PI) * 10) / 10;
}

/**
 * Runs complete posture analysis across a sequence of landmark frames.
 *
 * @param {Array<{landmarks:Array}>} landmarkFrames
 * @param {'side'|'front'|'rear'} [cameraAngle='side']
 * @returns {{headAlignment:number, torsoLean:number, shoulderTilt:number, shoulderStability:number, pelvicStability:number}}
 */
export function analyzePosture(landmarkFrames, cameraAngle = 'side') {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
    return {
      headAlignment: 0,
      torsoLean: 0,
      shoulderTilt: 0,
      shoulderStability: 100,
      pelvicStability: 100,
    };
  }

  let headSum = 0;
  let torsoSum = 0;
  let shoulderSum = 0;
  let pelvicSum = 0;
  let count = 0;

  for (const frame of landmarkFrames) {
    if (!frame.landmarks || frame.landmarks.length < 33) continue;
    headSum += analyzeHeadPosition(frame.landmarks);
    torsoSum += analyzeTorsoLean(frame.landmarks);
    shoulderSum += analyzeShoulderLevel(frame.landmarks);
    pelvicSum += analyzePelvicPosition(frame.landmarks);
    count++;
  }

  if (count === 0) {
    return {
      headAlignment: 0,
      torsoLean: 0,
      shoulderTilt: 0,
      shoulderStability: 100,
      pelvicStability: 100,
    };
  }

  const avgShoulder = Math.round((shoulderSum / count) * 10) / 10;
  const avgPelvic = Math.round((pelvicSum / count) * 10) / 10;

  return {
    headAlignment: Math.round((headSum / count) * 10) / 10,
    torsoLean: Math.round((torsoSum / count) * 10) / 10,
    shoulderTilt: avgShoulder,
    shoulderStability: Math.max(0, Math.round(100 - avgShoulder * 5)),
    pelvicStability: Math.max(0, Math.round(100 - avgPelvic * 5)),
    cameraAngle,
  };
}

