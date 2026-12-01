/**
 * @fileoverview Dynamic knee valgus estimator for frontal-plane knee tracking.
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';
import { calculateAngle } from './angleCalculator';

/**
 * Computes frontal-plane knee valgus deviation angle (degrees from straight hip-ankle line).
 *
 * @param {{x:number, y:number}} hip
 * @param {{x:number, y:number}} knee
 * @param {{x:number, y:number}} ankle
 * @returns {number} Deviation angle in degrees
 */
export function getValgusAngle(hip, knee, ankle) {
  if (!hip || !knee || !ankle) return 0;
  const interior = calculateAngle(hip, knee, ankle);
  return Math.round(Math.max(0, 180 - interior) * 10) / 10;
}

/**
 * Classifies dynamic valgus risk tier.
 *
 * @param {number} angle Degrees of medial knee deviation
 * @returns {'normal'|'mild'|'moderate'|'severe'}
 */
export function classifyValgusRisk(angle) {
  if (angle < 5) return 'normal';
  if (angle < 10) return 'mild';
  if (angle < 15) return 'moderate';
  return 'severe';
}

/**
 * Estimates dynamic knee valgus for a single landmark frame and side.
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @param {'left'|'right'} [side='left']
 * @returns {{angle:number, risk:'normal'|'mild'|'moderate'|'severe'}}
 */
export function estimateDynamicValgus(landmarks, side = 'left') {
  if (!Array.isArray(landmarks) || landmarks.length < 33) {
    return { angle: 0, risk: 'normal' };
  }

  const hipIdx = side === 'left' ? LandmarkIndex.LEFT_HIP : LandmarkIndex.RIGHT_HIP;
  const kneeIdx = side === 'left' ? LandmarkIndex.LEFT_KNEE : LandmarkIndex.RIGHT_KNEE;
  const ankleIdx = side === 'left' ? LandmarkIndex.LEFT_ANKLE : LandmarkIndex.RIGHT_ANKLE;

  const angle = getValgusAngle(landmarks[hipIdx], landmarks[kneeIdx], landmarks[ankleIdx]);
  return { angle, risk: classifyValgusRisk(angle) };
}

