/**
 * @fileoverview Pose detection result shape and factory.
 */

/**
 * @param {object} params
 * @param {Array} params.landmarks
 * @param {number} params.confidence
 * @param {boolean} params.fullBodyDetected
 * @param {number} [params.timestampMs]
 * @returns {object}
 */
export function createPoseResult({ landmarks = [], confidence = 0, fullBodyDetected = false, timestampMs = Date.now() }) {
  return {
    landmarks,
    confidence,
    fullBodyDetected,
    timestampMs,
  };
}

