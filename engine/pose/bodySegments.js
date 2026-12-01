/**
 * @fileoverview Body segment definitions and geometric helpers for MediaPipe 33-point pose landmarks.
 * @module engine/pose/bodySegments
 */

/**
 * MediaPipe Pose Landmarker 33-point landmark indices.
 * @readonly
 * @enum {number}
 */
export const MEDIAPIPE_LANDMARKS = Object.freeze({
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
 * Named anatomical body segments mapped to MediaPipe landmark indices.
 * Segments with array endpoints compute midpoints for composite joints (e.g. TORSO, HEAD, NECK).
 *
 * @readonly
 * @type {Record<string, { start: number | number[], end: number | number[], side: 'left' | 'right' | 'center' }>}
 */
export const BODY_SEGMENTS = Object.freeze({
  HEAD: {
    start: [MEDIAPIPE_LANDMARKS.LEFT_EAR, MEDIAPIPE_LANDMARKS.RIGHT_EAR],
    end: MEDIAPIPE_LANDMARKS.NOSE,
    side: 'center',
  },
  NECK: {
    start: [MEDIAPIPE_LANDMARKS.LEFT_SHOULDER, MEDIAPIPE_LANDMARKS.RIGHT_SHOULDER],
    end: [MEDIAPIPE_LANDMARKS.LEFT_EAR, MEDIAPIPE_LANDMARKS.RIGHT_EAR],
    side: 'center',
  },
  TORSO: {
    start: [MEDIAPIPE_LANDMARKS.LEFT_HIP, MEDIAPIPE_LANDMARKS.RIGHT_HIP],
    end: [MEDIAPIPE_LANDMARKS.LEFT_SHOULDER, MEDIAPIPE_LANDMARKS.RIGHT_SHOULDER],
    side: 'center',
  },
  SHOULDERS: {
    start: MEDIAPIPE_LANDMARKS.LEFT_SHOULDER,
    end: MEDIAPIPE_LANDMARKS.RIGHT_SHOULDER,
    side: 'center',
  },
  PELVIS: {
    start: MEDIAPIPE_LANDMARKS.LEFT_HIP,
    end: MEDIAPIPE_LANDMARKS.RIGHT_HIP,
    side: 'center',
  },
  LEFT_UPPER_ARM: {
    start: MEDIAPIPE_LANDMARKS.LEFT_SHOULDER,
    end: MEDIAPIPE_LANDMARKS.LEFT_ELBOW,
    side: 'left',
  },
  RIGHT_UPPER_ARM: {
    start: MEDIAPIPE_LANDMARKS.RIGHT_SHOULDER,
    end: MEDIAPIPE_LANDMARKS.RIGHT_ELBOW,
    side: 'right',
  },
  LEFT_FOREARM: {
    start: MEDIAPIPE_LANDMARKS.LEFT_ELBOW,
    end: MEDIAPIPE_LANDMARKS.LEFT_WRIST,
    side: 'left',
  },
  RIGHT_FOREARM: {
    start: MEDIAPIPE_LANDMARKS.RIGHT_ELBOW,
    end: MEDIAPIPE_LANDMARKS.RIGHT_WRIST,
    side: 'right',
  },
  LEFT_HAND: {
    start: MEDIAPIPE_LANDMARKS.LEFT_WRIST,
    end: MEDIAPIPE_LANDMARKS.LEFT_INDEX,
    side: 'left',
  },
  RIGHT_HAND: {
    start: MEDIAPIPE_LANDMARKS.RIGHT_WRIST,
    end: MEDIAPIPE_LANDMARKS.RIGHT_INDEX,
    side: 'right',
  },
  LEFT_THIGH: {
    start: MEDIAPIPE_LANDMARKS.LEFT_HIP,
    end: MEDIAPIPE_LANDMARKS.LEFT_KNEE,
    side: 'left',
  },
  RIGHT_THIGH: {
    start: MEDIAPIPE_LANDMARKS.RIGHT_HIP,
    end: MEDIAPIPE_LANDMARKS.RIGHT_KNEE,
    side: 'right',
  },
  LEFT_SHANK: {
    start: MEDIAPIPE_LANDMARKS.LEFT_KNEE,
    end: MEDIAPIPE_LANDMARKS.LEFT_ANKLE,
    side: 'left',
  },
  RIGHT_SHANK: {
    start: MEDIAPIPE_LANDMARKS.RIGHT_KNEE,
    end: MEDIAPIPE_LANDMARKS.RIGHT_ANKLE,
    side: 'right',
  },
  LEFT_FOOT: {
    start: MEDIAPIPE_LANDMARKS.LEFT_HEEL,
    end: MEDIAPIPE_LANDMARKS.LEFT_FOOT_INDEX,
    side: 'left',
  },
  RIGHT_FOOT: {
    start: MEDIAPIPE_LANDMARKS.RIGHT_HEEL,
    end: MEDIAPIPE_LANDMARKS.RIGHT_FOOT_INDEX,
    side: 'right',
  },
});

/**
 * Resolves a single index or an array of indices (averaged midpoint) from a landmark array.
 *
 * @param {Array<Object>} landmarks - Array of 33 MediaPipe landmarks.
 * @param {number | number[]} spec - Landmark index or array of indices to average.
 * @returns {{ x: number, y: number, z: number, visibility: number } | null} Resolved point or null if invalid.
 */
function resolveEndpoint(landmarks, spec) {
  if (!Array.isArray(landmarks)) {
    return null;
  }

  if (typeof spec === 'number') {
    const lm = landmarks[spec];
    if (!lm || !Number.isFinite(lm.x) || !Number.isFinite(lm.y)) {
      return null;
    }
    return {
      x: lm.x,
      y: lm.y,
      z: Number.isFinite(lm.z) ? lm.z : 0,
      visibility: lm.visibility ?? lm.score ?? lm.confidence ?? 1,
    };
  }

  if (Array.isArray(spec) && spec.length > 0) {
    let sumX = 0;
    let sumY = 0;
    let sumZ = 0;
    let minVis = 1;
    let count = 0;

    for (const idx of spec) {
      const lm = landmarks[idx];
      if (!lm || !Number.isFinite(lm.x) || !Number.isFinite(lm.y)) {
        return null;
      }
      sumX += lm.x;
      sumY += lm.y;
      sumZ += Number.isFinite(lm.z) ? lm.z : 0;
      const vis = lm.visibility ?? lm.score ?? lm.confidence ?? 1;
      if (vis < minVis) {
        minVis = vis;
      }
      count += 1;
    }

    return {
      x: sumX / count,
      y: sumY / count,
      z: sumZ / count,
      visibility: minVis,
    };
  }

  return null;
}

/**
 * Extracts start and end landmark positions for a named body segment.
 *
 * @param {Array<Object>} landmarks - Array of 33 MediaPipe pose landmarks.
 * @param {string} segmentName - Key from {@link BODY_SEGMENTS}.
 * @returns {{ name: string, side: string, start: Object, end: Object, midpoint: Object, confidence: number } | null}
 */
export function getSegmentLandmarks(landmarks, segmentName) {
  const def = BODY_SEGMENTS[segmentName];
  if (!def || !Array.isArray(landmarks)) {
    return null;
  }

  const start = resolveEndpoint(landmarks, def.start);
  const end = resolveEndpoint(landmarks, def.end);

  if (!start || !end) {
    return null;
  }

  return {
    name: segmentName,
    side: def.side,
    start,
    end,
    midpoint: {
      x: (start.x + end.x) / 2,
      y: (start.y + end.y) / 2,
      z: (start.z + end.z) / 2,
      visibility: Math.min(start.visibility, end.visibility),
    },
    confidence: Math.min(start.visibility, end.visibility),
  };
}

/**
 * Calculates Euclidean length of a named body segment in 2D or 3D.
 *
 * @param {Array<Object>} landmarks - Array of 33 MediaPipe pose landmarks.
 * @param {string} segmentName - Key from {@link BODY_SEGMENTS}.
 * @param {boolean} [use3D=false] - Whether to include z-axis depth in distance calculation.
 * @returns {number | null} Segment length in landmark coordinate units, or null if unavailable.
 */
export function calculateSegmentLength(landmarks, segmentName, use3D = false) {
  const seg = getSegmentLandmarks(landmarks, segmentName);
  if (!seg) {
    return null;
  }

  const dx = seg.end.x - seg.start.x;
  const dy = seg.end.y - seg.start.y;
  const dz = use3D ? seg.end.z - seg.start.z : 0;

  return Math.hypot(dx, dy, dz);
}
