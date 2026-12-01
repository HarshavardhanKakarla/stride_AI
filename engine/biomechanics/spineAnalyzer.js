/**
 * @fileoverview Posterior spine alignment and lateral deviation analyzer.
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';

/**
 * Measures lateral deviation of shoulder midpoint from hip midpoint (degrees from vertical).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {number} Deviation in degrees
 */
export function getSpineLateralDeviation(landmarks) {
  const ls = landmarks?.[LandmarkIndex.LEFT_SHOULDER];
  const rs = landmarks?.[LandmarkIndex.RIGHT_SHOULDER];
  const lh = landmarks?.[LandmarkIndex.LEFT_HIP];
  const rh = landmarks?.[LandmarkIndex.RIGHT_HIP];

  if (!ls || !rs || !lh || !rh) return 0;

  const midShoulderX = (ls.x + rs.x) / 2;
  const midShoulderY = (ls.y + rs.y) / 2;
  const midHipX = (lh.x + rh.x) / 2;
  const midHipY = (lh.y + rh.y) / 2;

  const dx = Math.abs(midShoulderX - midHipX);
  const dy = Math.abs(midHipY - midShoulderY);
  if (dy < 1e-6) return 0;

  return Math.round(((Math.atan2(dx, dy) * 180) / Math.PI) * 10) / 10;
}

/**
 * Estimates trunk rotation from shoulder depth differential.
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {number} Rotation in degrees
 */
export function getSpineRotation(landmarks) {
  const ls = landmarks?.[LandmarkIndex.LEFT_SHOULDER];
  const rs = landmarks?.[LandmarkIndex.RIGHT_SHOULDER];
  if (!ls || !rs) return 0;

  const dx = Math.abs(rs.x - ls.x);
  const dz = Math.abs((rs.z || 0) - (ls.z || 0));
  if (dx < 1e-6) return 0;

  return Math.round(((Math.atan2(dz, dx) * 180) / Math.PI) * 10) / 10;
}

/**
 * Analyzes overall spine alignment across a frame or sequence.
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {{lateralDeviationDeg:number, rotationDeg:number, aligned:boolean}}
 */
export function analyzeSpineAlignment(landmarks) {
  const lateralDeviationDeg = getSpineLateralDeviation(landmarks);
  const rotationDeg = getSpineRotation(landmarks);
  return {
    lateralDeviationDeg,
    rotationDeg,
    aligned: lateralDeviationDeg <= 5,
  };
}

