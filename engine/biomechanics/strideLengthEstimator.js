/**
 * @fileoverview Stride and step length estimation normalized by athlete body height.
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';
import { GaitEventType } from '../../contracts/GaitEventContract';

/**
 * Estimates body height in normalized image coordinates (nose to ankle).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {number} Normalized body height
 */
function getNormalizedBodyHeight(landmarks) {
  const nose = landmarks?.[LandmarkIndex.NOSE];
  const lAnkle = landmarks?.[LandmarkIndex.LEFT_ANKLE];
  const rAnkle = landmarks?.[LandmarkIndex.RIGHT_ANKLE];
  if (!nose || !lAnkle || !rAnkle) return 0.7;

  const avgAnkleY = (lAnkle.y + rAnkle.y) / 2;
  const height = Math.abs(avgAnkleY - nose.y);
  return height > 0.1 ? height : 0.7;
}

/**
 * Estimates step length (horizontal ankle separation at contact) in meters.
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @param {number} [athleteHeightMeters=1.75]
 * @returns {number} Estimated step length in meters
 */
export function estimateStepLength(landmarks, athleteHeightMeters = 1.75) {
  if (!Array.isArray(landmarks) || landmarks.length < 33) return 0;
  const lAnkle = landmarks[LandmarkIndex.LEFT_ANKLE];
  const rAnkle = landmarks[LandmarkIndex.RIGHT_ANKLE];
  if (!lAnkle || !rAnkle) return 0;

  const normHeight = getNormalizedBodyHeight(landmarks);
  const normSep = Math.abs(lAnkle.x - rAnkle.x);
  const metersPerUnit = athleteHeightMeters / normHeight;
  return Math.round(normSep * metersPerUnit * 100) / 100;
}

/**
 * Estimates average stride length (two consecutive steps) in meters.
 *
 * @param {Array<{frameIndex:number, landmarks:Array}>} landmarkFrames
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @param {number} [athleteHeightMeters=1.75]
 * @returns {number} Estimated stride length in meters
 */
export function estimateStrideLength(landmarkFrames, gaitEvents, athleteHeightMeters = 1.75) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) return 0;

  const contacts = (gaitEvents || []).filter(
    (e) =>
      e.type === GaitEventType.LEFT_FOOT_CONTACT ||
      e.type === GaitEventType.RIGHT_FOOT_CONTACT
  );

  const frameMap = new Map(landmarkFrames.map((f, idx) => [f.frameIndex ?? idx, f]));
  const stepLengths = [];

  for (const evt of contacts) {
    const frame = frameMap.get(evt.frameIndex);
    if (frame?.landmarks) {
      const step = estimateStepLength(frame.landmarks, athleteHeightMeters);
      if (step > 0.2) stepLengths.push(step);
    }
  }

  if (stepLengths.length === 0) {
    // Fallback: max ankle separation across sequence
    let maxSep = 0;
    for (const frame of landmarkFrames) {
      const step = estimateStepLength(frame.landmarks, athleteHeightMeters);
      if (step > maxSep) maxSep = step;
    }
    return Math.round(maxSep * 2 * 100) / 100;
  }

  const avgStep = stepLengths.reduce((s, v) => s + v, 0) / stepLengths.length;
  return Math.round(avgStep * 2 * 100) / 100;
}

