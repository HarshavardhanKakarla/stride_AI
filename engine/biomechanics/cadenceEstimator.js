/**
 * @fileoverview Running cadence estimator (steps per minute).
 */

import { GaitEventType } from '../../contracts/GaitEventContract';

/**
 * Estimates cadence in steps per minute (spm) from foot contact gait events.
 *
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @returns {number} Cadence in spm (0 if insufficient data)
 */
export function estimateCadence(gaitEvents) {
  if (!Array.isArray(gaitEvents) || gaitEvents.length < 2) return 0;

  const contacts = gaitEvents
    .filter(
      (e) =>
        e.type === GaitEventType.LEFT_FOOT_CONTACT ||
        e.type === GaitEventType.RIGHT_FOOT_CONTACT
    )
    .sort((a, b) => a.timestampMs - b.timestampMs);

  if (contacts.length < 2) return 0;

  const intervals = [];
  for (let i = 1; i < contacts.length; i++) {
    const dt = contacts[i].timestampMs - contacts[i - 1].timestampMs;
    if (dt >= 200 && dt <= 750) {
      intervals.push(dt);
    }
  }

  if (intervals.length === 0) return 0;

  const avgStepMs = intervals.reduce((s, v) => s + v, 0) / intervals.length;
  return Math.round(60000 / avgStepMs);
}

/**
 * Computes step frequency in Hz from contact timestamps.
 *
 * @param {Array<{timestampMs:number}>} contacts
 * @returns {number} Frequency in Hz
 */
export function getStepFrequency(contacts) {
  if (!Array.isArray(contacts) || contacts.length < 2) return 0;
  const totalSec = (contacts[contacts.length - 1].timestampMs - contacts[0].timestampMs) / 1000;
  if (totalSec <= 0) return 0;
  return Math.round(((contacts.length - 1) / totalSec) * 100) / 100;
}

/**
 * Applies a moving average smoothing window to cadence values.
 *
 * @param {number[]} cadenceValues
 * @param {number} [windowSize=3]
 * @returns {number[]}
 */
export function smoothCadence(cadenceValues, windowSize = 3) {
  if (!Array.isArray(cadenceValues) || cadenceValues.length === 0) return [];
  const half = Math.floor(windowSize / 2);
  return cadenceValues.map((_, idx) => {
    const start = Math.max(0, idx - half);
    const end = Math.min(cadenceValues.length - 1, idx + half);
    let sum = 0;
    for (let i = start; i <= end; i++) sum += cadenceValues[i];
    return Math.round(sum / (end - start + 1));
  });
}

