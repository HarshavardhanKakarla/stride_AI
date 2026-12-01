/**
 * @fileoverview Signal-processing gait phase & event detector (foot contact, toe-off, max knee drive).
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';
import { GaitEventType } from '../../contracts/GaitEventContract';
import { getKneeFlexion, getHipExtension } from './angleCalculator';
import { trackCOMOverTime } from './centerOfMass';

/**
 * Detects local maxima in vertical ankle Y (in image coordinates, larger Y = lower on screen = ground contact).
 *
 * @param {number[]} ankleYValues
 * @param {number} [minPeakDistance=8] Minimum frames between contacts
 * @returns {number[]} Frame indices of detected foot contacts
 */
export function detectFootContacts(ankleYValues, minPeakDistance = 8) {
  if (!Array.isArray(ankleYValues) || ankleYValues.length < 3) return [];

  const mean = ankleYValues.reduce((s, v) => s + v, 0) / ankleYValues.length;
  const contacts = [];

  for (let i = 1; i < ankleYValues.length - 1; i++) {
    const prev = ankleYValues[i - 1];
    const curr = ankleYValues[i];
    const next = ankleYValues[i + 1];

    // Local maximum in image Y (lowest point near ground) and below mean height
    if (curr >= prev && curr > next && curr >= mean) {
      if (contacts.length === 0 || i - contacts[contacts.length - 1] >= minPeakDistance) {
        contacts.push(i);
      } else if (curr > ankleYValues[contacts[contacts.length - 1]]) {
        contacts[contacts.length - 1] = i;
      }
    }
  }

  return contacts;
}

/**
 * Detects toe-off events occurring between consecutive foot contacts.
 *
 * @param {number[]} ankleYValues
 * @param {number[]} contactIndices
 * @returns {number[]} Frame indices of toe-off events
 */
export function detectToeOffs(ankleYValues, contactIndices) {
  if (!Array.isArray(ankleYValues) || !Array.isArray(contactIndices) || contactIndices.length === 0) {
    return [];
  }

  const toeOffs = [];
  for (let c = 0; c < contactIndices.length; c++) {
    const start = contactIndices[c];
    const end = c + 1 < contactIndices.length ? contactIndices[c + 1] : ankleYValues.length - 1;
    const stanceEnd = Math.min(end, start + Math.max(2, Math.floor((end - start) * 0.45)));

    // Toe-off occurs when ankle starts rising sharply (derivative becomes negative)
    let bestIdx = Math.min(start + 2, stanceEnd);
    let minDeriv = 0;
    for (let i = start + 1; i <= stanceEnd; i++) {
      const deriv = ankleYValues[i] - ankleYValues[i - 1];
      if (deriv < minDeriv) {
        minDeriv = deriv;
        bestIdx = i;
      }
    }
    if (bestIdx > start && bestIdx < ankleYValues.length) {
      toeOffs.push(bestIdx);
    }
  }

  return toeOffs;
}

/**
 * Validates that detected gait cycles fall within physiological running cadence bounds (100-240 spm).
 *
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} events
 * @returns {Array<import('../../contracts/GaitEventContract').GaitEventContract>}
 */
export function validateGaitCycles(events) {
  if (!Array.isArray(events)) return [];
  const contacts = events
    .filter((e) => e.type === GaitEventType.LEFT_FOOT_CONTACT || e.type === GaitEventType.RIGHT_FOOT_CONTACT)
    .sort((a, b) => a.timestampMs - b.timestampMs);

  if (contacts.length < 2) return events;

  const validTimestamps = new Set([contacts[0].timestampMs]);
  for (let i = 1; i < contacts.length; i++) {
    const dt = contacts[i].timestampMs - contacts[i - 1].timestampMs;
    // 200ms (300 spm) to 750ms (80 spm)
    if (dt >= 200 && dt <= 750) {
      validTimestamps.add(contacts[i].timestampMs);
    }
  }

  return events.filter(
    (e) =>
      (e.type !== GaitEventType.LEFT_FOOT_CONTACT && e.type !== GaitEventType.RIGHT_FOOT_CONTACT) ||
      validTimestamps.has(e.timestampMs)
  );
}

/**
 * Classifies each frame as 'stance' or 'swing' per side.
 *
 * @param {Array<{frameIndex:number, landmarks:Array}>} landmarkFrames
 * @returns {Array<{frameIndex:number, leftPhase:'stance'|'swing', rightPhase:'stance'|'swing'}>}
 */
export function classifyStanceSwing(landmarkFrames) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) return [];

  const leftY = landmarkFrames.map((f) => f.landmarks?.[LandmarkIndex.LEFT_ANKLE]?.y ?? 0);
  const rightY = landmarkFrames.map((f) => f.landmarks?.[LandmarkIndex.RIGHT_ANKLE]?.y ?? 0);

  const leftMean = leftY.reduce((s, v) => s + v, 0) / leftY.length;
  const rightMean = rightY.reduce((s, v) => s + v, 0) / rightY.length;

  return landmarkFrames.map((f, idx) => ({
    frameIndex: f.frameIndex ?? idx,
    leftPhase: leftY[idx] >= leftMean ? 'stance' : 'swing',
    rightPhase: rightY[idx] >= rightMean ? 'stance' : 'swing',
  }));
}

/**
 * Detects full set of biomechanical gait events across a landmark frame sequence.
 *
 * @param {Array<{frameIndex:number, timestampMs:number, landmarks:Array}>} landmarkFrames
 * @returns {Array<import('../../contracts/GaitEventContract').GaitEventContract>}
 */
export function detectGaitPhases(landmarkFrames) {
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length < 5) return [];

  const leftAnkleY = landmarkFrames.map((f) => f.landmarks?.[LandmarkIndex.LEFT_ANKLE]?.y ?? 0);
  const rightAnkleY = landmarkFrames.map((f) => f.landmarks?.[LandmarkIndex.RIGHT_ANKLE]?.y ?? 0);

  const leftContacts = detectFootContacts(leftAnkleY);
  const rightContacts = detectFootContacts(rightAnkleY);
  const leftToeOffs = detectToeOffs(leftAnkleY, leftContacts);
  const rightToeOffs = detectToeOffs(rightAnkleY, rightContacts);

  const events = [];

  for (const idx of leftContacts) {
    const f = landmarkFrames[idx];
    events.push({
      type: GaitEventType.LEFT_FOOT_CONTACT,
      frameIndex: f.frameIndex ?? idx,
      timestampMs: f.timestampMs ?? idx * 33.33,
      side: 'left',
      label: 'Left Foot Contact',
    });
  }

  for (const idx of rightContacts) {
    const f = landmarkFrames[idx];
    events.push({
      type: GaitEventType.RIGHT_FOOT_CONTACT,
      frameIndex: f.frameIndex ?? idx,
      timestampMs: f.timestampMs ?? idx * 33.33,
      side: 'right',
      label: 'Right Foot Contact',
    });
  }

  for (const idx of leftToeOffs) {
    const f = landmarkFrames[idx];
    events.push({
      type: GaitEventType.TOE_OFF,
      frameIndex: f.frameIndex ?? idx,
      timestampMs: f.timestampMs ?? idx * 33.33,
      side: 'left',
      label: 'Left Toe Off',
    });
  }

  for (const idx of rightToeOffs) {
    const f = landmarkFrames[idx];
    events.push({
      type: GaitEventType.TOE_OFF,
      frameIndex: f.frameIndex ?? idx,
      timestampMs: f.timestampMs ?? idx * 33.33,
      side: 'right',
      label: 'Right Toe Off',
    });
  }

  // Max Knee Drive & Max Hip Extension peaks
  let maxKneeIdx = 0;
  let maxKneeVal = -1;
  let maxHipIdx = 0;
  let maxHipVal = -1;

  for (let i = 0; i < landmarkFrames.length; i++) {
    const lm = landmarkFrames[i].landmarks;
    if (!lm) continue;
    const kf = Math.max(getKneeFlexion(lm, 'left'), getKneeFlexion(lm, 'right'));
    if (kf > maxKneeVal) {
      maxKneeVal = kf;
      maxKneeIdx = i;
    }
    const he = Math.max(getHipExtension(lm, 'left'), getHipExtension(lm, 'right'));
    if (he > maxHipVal) {
      maxHipVal = he;
      maxHipIdx = i;
    }
  }

  if (landmarkFrames[maxKneeIdx]) {
    events.push({
      type: GaitEventType.MAX_KNEE_DRIVE,
      frameIndex: landmarkFrames[maxKneeIdx].frameIndex ?? maxKneeIdx,
      timestampMs: landmarkFrames[maxKneeIdx].timestampMs ?? maxKneeIdx * 33.33,
      side: null,
      label: 'Maximum Knee Drive',
      data: { angle: maxKneeVal },
    });
  }

  if (landmarkFrames[maxHipIdx]) {
    events.push({
      type: GaitEventType.MAX_HIP_EXTENSION,
      frameIndex: landmarkFrames[maxHipIdx].frameIndex ?? maxHipIdx,
      timestampMs: landmarkFrames[maxHipIdx].timestampMs ?? maxHipIdx * 33.33,
      side: null,
      label: 'Maximum Hip Extension',
      data: { angle: maxHipVal },
    });
  }

  // Peak Vertical Oscillation (highest CoM = lowest Y)
  const com = trackCOMOverTime(landmarkFrames);
  if (com.length > 0) {
    let minComY = Infinity;
    let peakComIdx = 0;
    for (let i = 0; i < com.length; i++) {
      if (com[i].y < minComY) {
        minComY = com[i].y;
        peakComIdx = i;
      }
    }
    events.push({
      type: GaitEventType.PEAK_VERTICAL_OSCILLATION,
      frameIndex: com[peakComIdx].frameIndex ?? peakComIdx,
      timestampMs: com[peakComIdx].timestampMs ?? peakComIdx * 33.33,
      side: null,
      label: 'Peak Vertical Oscillation',
    });
  }

  return validateGaitCycles(events).sort((a, b) => a.frameIndex - b.frameIndex);
}

