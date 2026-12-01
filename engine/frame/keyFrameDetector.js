/**
 * @fileoverview Key frame detector identifying peak knee drive, max hip extension, and initial contact frames.
 */

import { getKneeFlexion, getHipExtension } from '../biomechanics/angleCalculator';

/**
 * Checks if a frame represents a local peak in knee flexion (max knee drive).
 *
 * @param {object} frame
 * @param {object} prevFrame
 * @param {object} nextFrame
 * @returns {boolean}
 */
export function isMaxKneeDrive(frame, prevFrame, nextFrame) {
  if (!frame?.landmarks || !prevFrame?.landmarks || !nextFrame?.landmarks) return false;
  const curr = Math.max(getKneeFlexion(frame.landmarks, 'left'), getKneeFlexion(frame.landmarks, 'right'));
  const prev = Math.max(getKneeFlexion(prevFrame.landmarks, 'left'), getKneeFlexion(prevFrame.landmarks, 'right'));
  const next = Math.max(getKneeFlexion(nextFrame.landmarks, 'left'), getKneeFlexion(nextFrame.landmarks, 'right'));
  return curr > prev && curr > next && curr > 55;
}

/**
 * Checks if a frame represents a local peak in hip extension.
 *
 * @param {object} frame
 * @param {object} prevFrame
 * @param {object} nextFrame
 * @returns {boolean}
 */
export function isMaxHipExtension(frame, prevFrame, nextFrame) {
  if (!frame?.landmarks || !prevFrame?.landmarks || !nextFrame?.landmarks) return false;
  const curr = Math.max(getHipExtension(frame.landmarks, 'left'), getHipExtension(frame.landmarks, 'right'));
  const prev = Math.max(getHipExtension(prevFrame.landmarks, 'left'), getHipExtension(prevFrame.landmarks, 'right'));
  const next = Math.max(getHipExtension(nextFrame.landmarks, 'left'), getHipExtension(nextFrame.landmarks, 'right'));
  return curr > prev && curr > next && curr > 155;
}

/**
 * Checks if a frame matches an initial contact gait event.
 *
 * @param {object} frame
 * @param {Array<{frameIndex:number, type:string}>} gaitEvents
 * @returns {boolean}
 */
export function isInitialContact(frame, gaitEvents = []) {
  if (!frame || !Array.isArray(gaitEvents)) return false;
  return gaitEvents.some(
    (e) =>
      e.frameIndex === frame.frameIndex &&
      (e.type === 'left_contact' || e.type === 'right_contact')
  );
}

/**
 * Scans landmark frames and gait events to return biomechanically significant key frames.
 *
 * @param {Array<{frameIndex:number, timestampMs:number, landmarks:Array}>} landmarkFrames
 * @param {Array<{frameIndex:number, type:string}>} gaitEvents
 * @returns {Array<{frameIndex:number, timestampMs:number, reason:string}>}
 */
export function detectKeyFrames(landmarkFrames, gaitEvents = []) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) return [];
  const keyFrames = [];

  for (let i = 0; i < landmarkFrames.length; i++) {
    const curr = landmarkFrames[i];
    const prev = i > 0 ? landmarkFrames[i - 1] : null;
    const next = i < landmarkFrames.length - 1 ? landmarkFrames[i + 1] : null;

    if (isInitialContact(curr, gaitEvents)) {
      keyFrames.push({ frameIndex: curr.frameIndex, timestampMs: curr.timestampMs, reason: 'initial_contact' });
    } else if (isMaxKneeDrive(curr, prev, next)) {
      keyFrames.push({ frameIndex: curr.frameIndex, timestampMs: curr.timestampMs, reason: 'max_knee_drive' });
    } else if (isMaxHipExtension(curr, prev, next)) {
      keyFrames.push({ frameIndex: curr.frameIndex, timestampMs: curr.timestampMs, reason: 'max_hip_extension' });
    }
  }

  return keyFrames;
}

