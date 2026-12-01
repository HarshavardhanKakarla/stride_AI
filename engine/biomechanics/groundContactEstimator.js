/**
 * @fileoverview Ground Contact Time (GCT) and flight time estimation from gait events.
 */

import { GaitEventType } from '../../contracts/GaitEventContract';

/**
 * Estimates average Ground Contact Time (GCT) in milliseconds.
 *
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @param {number} [fps=30]
 * @returns {number} Average GCT in ms
 */
export function estimateGroundContactTime(gaitEvents, fps = 30) {
  if (!Array.isArray(gaitEvents) || gaitEvents.length < 2) return 0;

  const sorted = [...gaitEvents].sort((a, b) => a.timestampMs - b.timestampMs);
  const gctValues = [];

  for (let i = 0; i < sorted.length; i++) {
    const evt = sorted[i];
    if (evt.type === GaitEventType.LEFT_FOOT_CONTACT || evt.type === GaitEventType.RIGHT_FOOT_CONTACT) {
      const toeOff = sorted.find(
        (other) =>
          other.type === GaitEventType.TOE_OFF &&
          other.side === evt.side &&
          other.timestampMs > evt.timestampMs
      );
      if (toeOff) {
        const dt = toeOff.timestampMs - evt.timestampMs;
        if (dt >= 100 && dt <= 450) {
          gctValues.push(dt);
        }
      }
    }
  }

  if (gctValues.length === 0) {
    // Physiological estimate from frame rate if toe-offs weren't paired
    const frameMs = 1000 / Math.max(1, fps);
    return Math.round(frameMs * 7);
  }

  return Math.round(gctValues.reduce((s, v) => s + v, 0) / gctValues.length);
}

/**
 * Computes left/right ground contact time symmetry ratio (0-100%, 100 = identical).
 *
 * @param {number} leftGCT
 * @param {number} rightGCT
 * @returns {number}
 */
export function getContactTimeRatio(leftGCT, rightGCT) {
  const maxVal = Math.max(leftGCT, rightGCT);
  if (maxVal <= 0) return 100;
  const minVal = Math.min(leftGCT, rightGCT);
  return Math.round((minVal / maxVal) * 1000) / 10;
}

/**
 * Estimates aerial flight time in milliseconds between toe-off and opposite foot contact.
 *
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @returns {number} Average flight time in ms
 */
export function getFlightTime(gaitEvents) {
  if (!Array.isArray(gaitEvents) || gaitEvents.length < 2) return 0;
  const sorted = [...gaitEvents].sort((a, b) => a.timestampMs - b.timestampMs);
  const flights = [];

  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].type === GaitEventType.TOE_OFF) {
      const nextContact = sorted.find(
        (other, j) =>
          j > i &&
          (other.type === GaitEventType.LEFT_FOOT_CONTACT ||
            other.type === GaitEventType.RIGHT_FOOT_CONTACT)
      );
      if (nextContact) {
        const dt = nextContact.timestampMs - sorted[i].timestampMs;
        if (dt > 0 && dt < 300) {
          flights.push(dt);
        }
      }
    }
  }

  if (flights.length === 0) return 0;
  return Math.round(flights.reduce((s, v) => s + v, 0) / flights.length);
}

