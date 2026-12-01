/**
 * @fileoverview Overstriding detector measuring foot landing distance relative to Center of Mass.
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';
import { estimateCenterOfMass } from './centerOfMass';

/**
 * Measures horizontal distance between landing foot and Center of Mass (in normalized units).
 *
 * @param {{x:number}} footPos
 * @param {{x:number}} comPos
 * @returns {number} Horizontal distance
 */
export function measureFootLandingDistance(footPos, comPos) {
  if (!footPos || !comPos) return 0;
  return Math.round(Math.abs(footPos.x - comPos.x) * 1000) / 1000;
}

/**
 * Converts overstride distance (normalized) to a 0-100 severity/quality score (100 = no overstride).
 *
 * @param {number} distance Normalized distance ahead of CoM
 * @returns {number} Score 0-100
 */
export function getOverstrideScore(distance) {
  if (distance <= 0.05) return 100;
  if (distance >= 0.25) return 20;
  return Math.round(100 - ((distance - 0.05) / 0.2) * 80);
}

/**
 * Finds the frame index with the largest overstriding distance across foot contacts.
 *
 * @param {Array<{frameIndex:number, landmarks:Array}>} landmarkFrames
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @returns {{frameIndex:number, distance:number}}
 */
export function getWorstOverstrideFrame(landmarkFrames, gaitEvents) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
    return { frameIndex: 0, distance: 0 };
  }

  const frameMap = new Map(landmarkFrames.map((f, idx) => [f.frameIndex ?? idx, f]));
  const contacts = (gaitEvents || []).filter(
    (e) => e.type === 'left_contact' || e.type === 'right_contact'
  );

  let worstFrame = 0;
  let maxDist = 0;

  for (const evt of contacts) {
    const frame = frameMap.get(evt.frameIndex);
    if (!frame?.landmarks) continue;
    const com = estimateCenterOfMass(frame.landmarks);
    const ankleIdx = evt.side === 'right' ? LandmarkIndex.RIGHT_ANKLE : LandmarkIndex.LEFT_ANKLE;
    const dist = measureFootLandingDistance(frame.landmarks[ankleIdx], com);
    if (dist > maxDist) {
      maxDist = dist;
      worstFrame = evt.frameIndex;
    }
  }

  return { frameIndex: worstFrame, distance: maxDist };
}

/**
 * Detects whether overstriding is present across the run.
 *
 * @param {Array<{frameIndex:number, landmarks:Array}>} landmarkFrames
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @returns {{detected:boolean, distance:number, severity:'none'|'mild'|'moderate'|'severe', worstFrameIndex:number, score:number}}
 */
export function detectOverstriding(landmarkFrames, gaitEvents) {
  const { frameIndex, distance } = getWorstOverstrideFrame(landmarkFrames, gaitEvents);
  const detected = distance > 0.08;

  let severity = 'none';
  if (distance > 0.18) severity = 'severe';
  else if (distance > 0.12) severity = 'moderate';
  else if (distance > 0.08) severity = 'mild';

  return {
    detected,
    distance,
    severity,
    worstFrameIndex: frameIndex,
    score: getOverstrideScore(distance),
  };
}

