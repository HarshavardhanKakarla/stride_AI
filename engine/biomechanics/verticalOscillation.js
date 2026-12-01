/**
 * @fileoverview Vertical oscillation (bounce) measurement from Center of Mass trajectory.
 */

import { trackCOMOverTime } from './centerOfMass';

/**
 * Calculates vertical oscillation in centimeters from a sequence of CoM positions.
 * Converts normalized Y displacement into cm using a standard 175cm body scale factor.
 *
 * @param {Array<{y:number}>} comPositions
 * @param {number} [scaleCm=175] Approximate body height in cm in frame
 * @returns {number} Vertical oscillation in cm
 */
export function calculateVerticalOscillation(comPositions, scaleCm = 175) {
  if (!Array.isArray(comPositions) || comPositions.length < 2) return 0;

  let minY = Infinity;
  let maxY = -Infinity;
  for (const pos of comPositions) {
    if (typeof pos?.y === 'number') {
      if (pos.y < minY) minY = pos.y;
      if (pos.y > maxY) maxY = pos.y;
    }
  }

  if (!Number.isFinite(minY) || !Number.isFinite(maxY)) return 0;
  const displacementNorm = maxY - minY;
  // Assume body spans ~0.75 of frame height
  const cm = (displacementNorm / 0.75) * scaleCm;
  return Math.round(cm * 10) / 10;
}

/**
 * Extracts CoM trajectory from landmark frames.
 *
 * @param {Array<{frameIndex:number, timestampMs:number, landmarks:Array}>} landmarkFrames
 * @returns {Array<{frameIndex:number, timestampMs:number, x:number, y:number, z:number}>}
 */
export function extractCOMTrajectory(landmarkFrames) {
  return trackCOMOverTime(landmarkFrames);
}

/**
 * Calculates vertical oscillation per stride cycle.
 *
 * @param {Array<{frameIndex:number, y:number}>} comPositions
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @returns {number[]} Oscillation in cm per stride
 */
export function getOscillationPerStride(comPositions, gaitEvents) {
  if (!Array.isArray(comPositions) || comPositions.length < 2 || !Array.isArray(gaitEvents) || gaitEvents.length < 2) {
    return [];
  }

  const contacts = gaitEvents
    .filter((e) => e.type === 'left_contact' || e.type === 'right_contact')
    .sort((a, b) => a.frameIndex - b.frameIndex);

  const results = [];
  for (let i = 1; i < contacts.length; i++) {
    const slice = comPositions.filter(
      (p) => p.frameIndex >= contacts[i - 1].frameIndex && p.frameIndex <= contacts[i].frameIndex
    );
    if (slice.length >= 2) {
      results.push(calculateVerticalOscillation(slice));
    }
  }
  return results;
}

