/**
 * @fileoverview Gait cycle event types and event contract.
 */

/**
 * Canonical gait cycle event types.
 * @readonly
 * @enum {string}
 */
export const GaitEventType = Object.freeze({
  // Foot contact events (used by gait analyzer, cadence estimator, GCT estimator)
  LEFT_FOOT_CONTACT: 'left_contact',
  RIGHT_FOOT_CONTACT: 'right_contact',
  LEFT_FOOT_STRIKE: 'left_foot_strike',
  RIGHT_FOOT_STRIKE: 'right_foot_strike',

  // Stance phase events
  LEFT_MID_STANCE: 'left_mid_stance',
  RIGHT_MID_STANCE: 'right_mid_stance',

  // Toe-off events
  TOE_OFF: 'toe_off',
  LEFT_TOE_OFF: 'left_toe_off',
  RIGHT_TOE_OFF: 'right_toe_off',

  // Flight and oscillation
  PEAK_FLIGHT: 'peak_flight',
  PEAK_VERTICAL_OSCILLATION: 'peak_vertical_oscillation',

  // Biomechanical peaks
  MAX_KNEE_DRIVE: 'max_knee_drive',
  MAX_HIP_EXTENSION: 'max_hip_extension',

  // Stability and overstriding events
  STABILITY_LOSS: 'stability_loss',
  OVERSTRIDE_EVENT: 'overstride_event',
});

/**
 * @typedef {'left'|'right'|'bilateral'} GaitSide
 */

/**
 * @typedef {object} GaitEventContract
 * @property {string} id Unique event ID
 * @property {string} runId Associated run ID
 * @property {GaitEventType} type Event classification
 * @property {GaitSide} side Body side associated with the event
 * @property {number} frameIndex Zero-based video frame index
 * @property {number} timestampMs Event timestamp in milliseconds
 * @property {number} confidence Detection confidence (0-1)
 * @property {Record<string, number>} [anglesSnapshot] Key joint angles at the event frame
 */

/**
 * Creates a validated GaitEventContract record.
 *
 * @param {Partial<GaitEventContract> & { id: string, runId: string, type: GaitEventType }} input
 * @returns {GaitEventContract}
 */
export function createGaitEvent(input) {
  if (!input || !input.id || !input.runId || !input.type) {
    throw new Error('createGaitEvent requires id, runId, and type');
  }
  if (!Object.values(GaitEventType).includes(input.type)) {
    throw new Error(`Invalid GaitEventType: ${input.type}`);
  }

  let side = input.side;
  if (!side) {
    if (input.type.startsWith('left_')) side = 'left';
    else if (input.type.startsWith('right_')) side = 'right';
    else side = 'bilateral';
  }

  return {
    id: input.id,
    runId: input.runId,
    type: input.type,
    side,
    frameIndex: Number.isFinite(input.frameIndex) ? input.frameIndex : 0,
    timestampMs: Number.isFinite(input.timestampMs) ? input.timestampMs : 0,
    confidence: Number.isFinite(input.confidence) ? input.confidence : 0,
    anglesSnapshot: input.anglesSnapshot ? { ...input.anglesSnapshot } : undefined,
  };
}
