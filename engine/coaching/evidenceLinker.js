/**
 * @fileoverview Links coaching feedback items to concrete gait event frames for one-tap replay inspection.
 */

import { GaitEventType } from '../../contracts/GaitEventContract';

/**
 * Finds the most relevant frame index in gaitEvents for a feedback category/id.
 *
 * @param {object} feedbackItem
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @returns {number|null}
 */
export function findEvidenceFrame(feedbackItem, gaitEvents = []) {
  if (!feedbackItem || !Array.isArray(gaitEvents) || gaitEvents.length === 0) {
    return feedbackItem?.frameIndex ?? null;
  }

  if (typeof feedbackItem.frameIndex === 'number') {
    return feedbackItem.frameIndex;
  }

  const typePreferenceMap = {
    footStrike: [GaitEventType.OVERSTRIDE_EVENT, GaitEventType.LEFT_FOOT_CONTACT, GaitEventType.RIGHT_FOOT_CONTACT],
    stability: [GaitEventType.STABILITY_LOSS, GaitEventType.LEFT_FOOT_CONTACT],
    efficiency: [GaitEventType.MAX_KNEE_DRIVE, GaitEventType.PEAK_VERTICAL_OSCILLATION, GaitEventType.MAX_HIP_EXTENSION],
    posture: [GaitEventType.LEFT_FOOT_CONTACT, GaitEventType.RIGHT_FOOT_CONTACT],
    symmetry: [GaitEventType.LEFT_FOOT_CONTACT, GaitEventType.RIGHT_FOOT_CONTACT],
  };

  const preferred = typePreferenceMap[feedbackItem.category] || [];
  for (const evtType of preferred) {
    const match = gaitEvents.find((e) => e.type === evtType);
    if (match) return match.frameIndex;
  }

  return gaitEvents[0]?.frameIndex ?? null;
}

/**
 * Enriches feedback items with linked frameIndex values from gait events.
 *
 * @param {Array} feedbackItems
 * @param {Array} gaitEvents
 * @returns {Array}
 */
export function linkFeedbackToFrames(feedbackItems, gaitEvents = []) {
  if (!Array.isArray(feedbackItems)) return [];
  return feedbackItems.map((item) => ({
    ...item,
    frameIndex: findEvidenceFrame(item, gaitEvents),
  }));
}

