/**
 * @fileoverview 33-point MediaPipe/BlazePose-compatible pose landmark contract.
 */

/**
 * Standardized 33-keypoint body landmark indices.
 * @readonly
 * @enum {number}
 */
export const LandmarkIndex = Object.freeze({
  NOSE: 0,
  LEFT_EYE_INNER: 1,
  LEFT_EYE: 2,
  LEFT_EYE_OUTER: 3,
  RIGHT_EYE_INNER: 4,
  RIGHT_EYE: 5,
  RIGHT_EYE_OUTER: 6,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  MOUTH_LEFT: 9,
  MOUTH_RIGHT: 10,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_PINKY: 17,
  RIGHT_PINKY: 18,
  LEFT_INDEX: 19,
  RIGHT_INDEX: 20,
  LEFT_THUMB: 21,
  RIGHT_THUMB: 22,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
});

/**
 * Total expected landmarks per pose frame.
 * @type {number}
 */
export const LANDMARK_COUNT = 33;

/**
 * Canonical skeleton bone connections as pairs of LandmarkIndex values.
 * @type {ReadonlyArray<readonly [number, number]>}
 */
export const SKELETON_CONNECTIONS = Object.freeze([
  [LandmarkIndex.LEFT_EAR, LandmarkIndex.LEFT_EYE_OUTER],
  [LandmarkIndex.RIGHT_EAR, LandmarkIndex.RIGHT_EYE_OUTER],
  [LandmarkIndex.LEFT_SHOULDER, LandmarkIndex.RIGHT_SHOULDER],
  [LandmarkIndex.LEFT_SHOULDER, LandmarkIndex.LEFT_ELBOW],
  [LandmarkIndex.LEFT_ELBOW, LandmarkIndex.LEFT_WRIST],
  [LandmarkIndex.RIGHT_SHOULDER, LandmarkIndex.RIGHT_ELBOW],
  [LandmarkIndex.RIGHT_ELBOW, LandmarkIndex.RIGHT_WRIST],
  [LandmarkIndex.LEFT_SHOULDER, LandmarkIndex.LEFT_HIP],
  [LandmarkIndex.RIGHT_SHOULDER, LandmarkIndex.RIGHT_HIP],
  [LandmarkIndex.LEFT_HIP, LandmarkIndex.RIGHT_HIP],
  [LandmarkIndex.LEFT_HIP, LandmarkIndex.LEFT_KNEE],
  [LandmarkIndex.LEFT_KNEE, LandmarkIndex.LEFT_ANKLE],
  [LandmarkIndex.LEFT_ANKLE, LandmarkIndex.LEFT_HEEL],
  [LandmarkIndex.LEFT_HEEL, LandmarkIndex.LEFT_FOOT_INDEX],
  [LandmarkIndex.LEFT_ANKLE, LandmarkIndex.LEFT_FOOT_INDEX],
  [LandmarkIndex.RIGHT_HIP, LandmarkIndex.RIGHT_KNEE],
  [LandmarkIndex.RIGHT_KNEE, LandmarkIndex.RIGHT_ANKLE],
  [LandmarkIndex.RIGHT_ANKLE, LandmarkIndex.RIGHT_HEEL],
  [LandmarkIndex.RIGHT_HEEL, LandmarkIndex.RIGHT_FOOT_INDEX],
  [LandmarkIndex.RIGHT_ANKLE, LandmarkIndex.RIGHT_FOOT_INDEX],
]);

/**
 * @typedef {object} LandmarkPoint
 * @property {number} index Landmark index (0-32)
 * @property {number} x Normalized horizontal coordinate [0, 1]
 * @property {number} y Normalized vertical coordinate [0, 1]
 * @property {number} z Depth relative to hip midpoint
 * @property {number} visibility Confidence score [0, 1]
 */

/**
 * @typedef {object} LandmarkFrameContract
 * @property {string} [id] Optional DB row ID
 * @property {string} runId Associated run ID
 * @property {number} frameIndex Zero-based frame index
 * @property {number} timestampMs Frame timestamp relative to video start in ms
 * @property {number} confidence Mean pose detection confidence [0, 1]
 * @property {LandmarkPoint[]} landmarks Ordered 33-point landmark array
 */

/**
 * Validates that a landmark frame contains valid coordinates and structure.
 *
 * @param {LandmarkFrameContract} frame
 * @returns {boolean}
 */
export function isValidLandmarkFrame(frame) {
  if (!frame || !frame.runId || !Array.isArray(frame.landmarks)) {
    return false;
  }
  if (frame.landmarks.length !== LANDMARK_COUNT) {
    return false;
  }
  return frame.landmarks.every(
    (pt) =>
      pt &&
      typeof pt.x === 'number' &&
      typeof pt.y === 'number' &&
      Number.isFinite(pt.x) &&
      Number.isFinite(pt.y)
  );
}
