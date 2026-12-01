/**
 * @fileoverview Confidence filtering and temporal interpolation for MediaPipe 33-point landmarks.
 * @module engine/pose/confidenceFilter
 */

import { MEDIAPIPE_LANDMARKS } from './bodySegments.js';

const KEY_RUNNING_INDICES = [
  MEDIAPIPE_LANDMARKS.NOSE,
  MEDIAPIPE_LANDMARKS.LEFT_EAR,
  MEDIAPIPE_LANDMARKS.RIGHT_EAR,
  MEDIAPIPE_LANDMARKS.LEFT_SHOULDER,
  MEDIAPIPE_LANDMARKS.RIGHT_SHOULDER,
  MEDIAPIPE_LANDMARKS.LEFT_ELBOW,
  MEDIAPIPE_LANDMARKS.RIGHT_ELBOW,
  MEDIAPIPE_LANDMARKS.LEFT_WRIST,
  MEDIAPIPE_LANDMARKS.RIGHT_WRIST,
  MEDIAPIPE_LANDMARKS.LEFT_HIP,
  MEDIAPIPE_LANDMARKS.RIGHT_HIP,
  MEDIAPIPE_LANDMARKS.LEFT_KNEE,
  MEDIAPIPE_LANDMARKS.RIGHT_KNEE,
  MEDIAPIPE_LANDMARKS.LEFT_ANKLE,
  MEDIAPIPE_LANDMARKS.RIGHT_ANKLE,
  MEDIAPIPE_LANDMARKS.LEFT_HEEL,
  MEDIAPIPE_LANDMARKS.RIGHT_HEEL,
  MEDIAPIPE_LANDMARKS.LEFT_FOOT_INDEX,
  MEDIAPIPE_LANDMARKS.RIGHT_FOOT_INDEX,
];

/**
 * Reads landmark confidence score across common property names.
 *
 * @param {Object | null | undefined} landmark - Single landmark object.
 * @returns {number} Confidence score in [0, 1].
 */
function readConfidence(landmark) {
  if (!landmark) return 0;
  const val = landmark.visibility ?? landmark.score ?? landmark.confidence;
  return Number.isFinite(val) ? Math.max(0, Math.min(1, val)) : 1;
}

/**
 * Filters a frame's landmarks by a confidence threshold.
 * Landmarks below threshold are flagged (`isReliable: false`) or optionally nullified.
 *
 * @param {Array<Object>} landmarks - Array of 33 MediaPipe landmarks.
 * @param {number} [threshold=0.5] - Minimum acceptable confidence score in [0, 1].
 * @param {Object} [options={}] - Filtering options.
 * @param {boolean} [options.nullify=false] - Replace low-confidence entries with `null`.
 * @returns {Array<Object | null>} Filtered landmark array.
 */
export function filterByConfidence(landmarks, threshold = 0.5, options = {}) {
  if (!Array.isArray(landmarks)) {
    return [];
  }

  const { nullify = false } = options;

  return landmarks.map((lm) => {
    if (!lm || !Number.isFinite(lm.x) || !Number.isFinite(lm.y)) {
      return nullify ? null : { x: 0, y: 0, z: 0, visibility: 0, isReliable: false };
    }

    const conf = readConfidence(lm);
    const isReliable = conf >= threshold;

    if (!isReliable && nullify) {
      return null;
    }

    return {
      ...lm,
      z: Number.isFinite(lm.z) ? lm.z : 0,
      visibility: conf,
      isReliable,
    };
  });
}

/**
 * Temporally interpolates low-confidence landmarks across a sequence of frames.
 *
 * @param {Array<Array<Object> | { landmarks: Array<Object>, timestamp?: number }>} sequence - Frame sequence.
 * @param {number} [threshold=0.5] - Confidence threshold below which a landmark is interpolated.
 * @param {number} [maxGap=10] - Maximum consecutive low-confidence frames to interpolate across.
 * @returns {Array<Array<Object> | { landmarks: Array<Object>, timestamp?: number }>} Sequence with interpolated landmarks.
 */
export function interpolateLowConfidence(sequence, threshold = 0.5, maxGap = 10) {
  if (!Array.isArray(sequence) || sequence.length === 0) {
    return [];
  }

  const isWrapped = !Array.isArray(sequence[0]);
  const frames = sequence.map((item) => {
    const lms = isWrapped ? item?.landmarks : item;
    return Array.isArray(lms) ? lms.map((lm) => (lm ? { ...lm } : null)) : [];
  });

  const numFrames = frames.length;
  const numLandmarks = frames[0]?.length || 33;

  for (let idx = 0; idx < numLandmarks; idx++) {
    let i = 0;
    while (i < numFrames) {
      const lm = frames[i][idx];
      const conf = readConfidence(lm);
      const isValid = lm && Number.isFinite(lm.x) && Number.isFinite(lm.y) && conf >= threshold;

      if (isValid) {
        i += 1;
        continue;
      }

      const gapStart = i;
      while (i < numFrames) {
        const cur = frames[i][idx];
        const curConf = readConfidence(cur);
        const curValid = cur && Number.isFinite(cur.x) && Number.isFinite(cur.y) && curConf >= threshold;
        if (curValid) break;
        i += 1;
      }
      const gapEnd = i - 1;
      const gapLen = gapEnd - gapStart + 1;

      if (gapLen > maxGap) {
        continue;
      }

      const prevIdx = gapStart - 1;
      const nextIdx = i < numFrames ? i : -1;

      if (prevIdx >= 0 && nextIdx >= 0) {
        const prev = frames[prevIdx][idx];
        const next = frames[nextIdx][idx];
        const span = nextIdx - prevIdx;

        for (let k = gapStart; k <= gapEnd; k++) {
          const t = (k - prevIdx) / span;
          const prevZ = Number.isFinite(prev.z) ? prev.z : 0;
          const nextZ = Number.isFinite(next.z) ? next.z : 0;
          frames[k][idx] = {
            ...(frames[k][idx] || {}),
            x: prev.x + (next.x - prev.x) * t,
            y: prev.y + (next.y - prev.y) * t,
            z: prevZ + (nextZ - prevZ) * t,
            visibility: Math.min(readConfidence(prev), readConfidence(next)) * 0.9,
            interpolated: true,
          };
        }
      } else if (prevIdx >= 0 && gapLen <= Math.floor(maxGap / 2)) {
        const prev = frames[prevIdx][idx];
        for (let k = gapStart; k <= gapEnd; k++) {
          frames[k][idx] = {
            ...prev,
            visibility: readConfidence(prev) * 0.75,
            interpolated: true,
          };
        }
      } else if (nextIdx >= 0 && gapLen <= Math.floor(maxGap / 2)) {
        const next = frames[nextIdx][idx];
        for (let k = gapStart; k <= gapEnd; k++) {
          frames[k][idx] = {
            ...next,
            visibility: readConfidence(next) * 0.75,
            interpolated: true,
          };
        }
      }
    }
  }

  if (isWrapped) {
    return sequence.map((item, idx) => ({
      ...item,
      landmarks: frames[idx],
    }));
  }

  return frames;
}

/**
 * Computes overall pose confidence summary across all or key running landmarks.
 *
 * @param {Array<Object>} landmarks - Array of 33 MediaPipe landmarks.
 * @param {Object} [options={}] - Calculation options.
 * @param {boolean} [options.keyOnly=false] - Only evaluate the 19 primary running kinematics landmarks.
 * @param {number} [options.threshold=0.5] - Threshold for flagging low-confidence landmarks.
 * @returns {{ overall: number, minConfidence: number, reliableCount: number, totalCount: number, lowConfidenceIndices: number[] }}
 */
export function getOverallConfidence(landmarks, options = {}) {
  if (!Array.isArray(landmarks) || landmarks.length === 0) {
    return {
      overall: 0,
      minConfidence: 0,
      reliableCount: 0,
      totalCount: 0,
      lowConfidenceIndices: [],
    };
  }

  const { keyOnly = false, threshold = 0.5 } = options;
  const indices = keyOnly
    ? KEY_RUNNING_INDICES.filter((i) => i < landmarks.length)
    : landmarks.map((_, i) => i);

  let sum = 0;
  let minConfidence = 1;
  let reliableCount = 0;
  const lowConfidenceIndices = [];

  for (const idx of indices) {
    const conf = readConfidence(landmarks[idx]);
    sum += conf;
    if (conf < minConfidence) {
      minConfidence = conf;
    }
    if (conf >= threshold) {
      reliableCount += 1;
    } else {
      lowConfidenceIndices.push(idx);
    }
  }

  const totalCount = indices.length;

  return {
    overall: totalCount > 0 ? sum / totalCount : 0,
    minConfidence: totalCount > 0 ? minConfidence : 0,
    reliableCount,
    totalCount,
    lowConfidenceIndices,
  };
}
