/**
 * @fileoverview MediaPipe 33-point landmark validation, normalization, and body segment extraction.
 * @module engine/pose/landmarkProcessor
 */

import {
  BODY_SEGMENTS,
  MEDIAPIPE_LANDMARKS,
  calculateSegmentLength,
  getSegmentLandmarks,
} from './bodySegments.js';

const ESSENTIAL_INDICES = [
  MEDIAPIPE_LANDMARKS.LEFT_SHOULDER,
  MEDIAPIPE_LANDMARKS.RIGHT_SHOULDER,
  MEDIAPIPE_LANDMARKS.LEFT_HIP,
  MEDIAPIPE_LANDMARKS.RIGHT_HIP,
  MEDIAPIPE_LANDMARKS.LEFT_KNEE,
  MEDIAPIPE_LANDMARKS.RIGHT_KNEE,
  MEDIAPIPE_LANDMARKS.LEFT_ANKLE,
  MEDIAPIPE_LANDMARKS.RIGHT_ANKLE,
];

/**
 * Validates a 33-point MediaPipe landmark frame for completeness, numeric finiteness, and visibility.
 *
 * @param {Array<Object>} landmarks - Array of 33 MediaPipe pose landmarks.
 * @param {Object} [options={}] - Validation constraints.
 * @param {number} [options.minVisibility=0.3] - Minimum visibility required per landmark.
 * @param {number} [options.minValidRatio=0.6] - Minimum ratio of valid landmarks across the 33 points.
 * @param {boolean} [options.requireEssential=true] - Require core shoulders, hips, knees, and ankles.
 * @returns {{ valid: boolean, errors: string[], missingIndices: number[], validCount: number, confidence: number }}
 */
export function validateLandmarks(landmarks, options = {}) {
  const {
    minVisibility = 0.3,
    minValidRatio = 0.6,
    requireEssential = true,
  } = options;

  const errors = [];
  const missingIndices = [];

  if (!Array.isArray(landmarks)) {
    return {
      valid: false,
      errors: ['Landmarks must be an array'],
      missingIndices: Array.from({ length: 33 }, (_, i) => i),
      validCount: 0,
      confidence: 0,
    };
  }

  if (landmarks.length < 33) {
    errors.push(`Expected 33 MediaPipe landmarks, received ${landmarks.length}`);
  }

  let validCount = 0;
  let confSum = 0;
  const checkCount = Math.min(33, landmarks.length);

  for (let i = 0; i < checkCount; i++) {
    const lm = landmarks[i];
    const vis = lm ? (lm.visibility ?? lm.score ?? lm.confidence ?? 1) : 0;
    const isFinitePoint = Boolean(lm && Number.isFinite(lm.x) && Number.isFinite(lm.y));

    if (isFinitePoint && vis >= minVisibility) {
      validCount += 1;
      confSum += vis;
    } else {
      missingIndices.push(i);
    }
  }

  const ratio = checkCount > 0 ? validCount / 33 : 0;
  if (ratio < minValidRatio) {
    errors.push(`Valid landmark ratio ${(ratio * 100).toFixed(1)}% is below ${(minValidRatio * 100).toFixed(1)}%`);
  }

  if (requireEssential) {
    const missingEssential = ESSENTIAL_INDICES.filter((idx) => missingIndices.includes(idx) || idx >= landmarks.length);
    if (missingEssential.length > 0) {
      errors.push(`Missing essential running landmarks at indices: ${missingEssential.join(', ')}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    missingIndices,
    validCount,
    confidence: checkCount > 0 ? confSum / checkCount : 0,
  };
}

/**
 * Normalizes MediaPipe 33-point landmarks relative to the pelvic center (hip midpoint)
 * and scales by torso length or full-body bounding height for scale/position invariance.
 *
 * @param {Array<Object>} landmarks - Array of 33 MediaPipe pose landmarks.
 * @param {Object} [options={}] - Normalization options.
 * @param {'torso' | 'bodyHeight' | 'shoulderWidth'} [options.scaleBy='torso'] - Reference anatomical scale metric.
 * @param {boolean} [options.centerAtHips=true] - Translate origin to hip midpoint.
 * @returns {{ landmarks: Array<Object>, origin: { x: number, y: number, z: number }, scale: number, valid: boolean }}
 */
export function normalizeLandmarks(landmarks, options = {}) {
  const { scaleBy = 'torso', centerAtHips = true } = options;
  const validation = validateLandmarks(landmarks, { requireEssential: false, minValidRatio: 0.25 });

  if (!Array.isArray(landmarks) || landmarks.length === 0) {
    return {
      landmarks: [],
      origin: { x: 0, y: 0, z: 0 },
      scale: 1,
      valid: false,
    };
  }

  const leftHip = landmarks[MEDIAPIPE_LANDMARKS.LEFT_HIP];
  const rightHip = landmarks[MEDIAPIPE_LANDMARKS.RIGHT_HIP];
  const leftShoulder = landmarks[MEDIAPIPE_LANDMARKS.LEFT_SHOULDER];
  const rightShoulder = landmarks[MEDIAPIPE_LANDMARKS.RIGHT_SHOULDER];

  let origin = { x: 0, y: 0, z: 0 };
  if (centerAtHips && leftHip && rightHip && Number.isFinite(leftHip.x) && Number.isFinite(rightHip.x)) {
    origin = {
      x: (leftHip.x + rightHip.x) / 2,
      y: (leftHip.y + rightHip.y) / 2,
      z: ((Number.isFinite(leftHip.z) ? leftHip.z : 0) + (Number.isFinite(rightHip.z) ? rightHip.z : 0)) / 2,
    };
  }

  let scale = 1;
  if (scaleBy === 'torso' && leftShoulder && rightShoulder && leftHip && rightHip) {
    const shMidX = (leftShoulder.x + rightShoulder.x) / 2;
    const shMidY = (leftShoulder.y + rightShoulder.y) / 2;
    const hipMidX = (leftHip.x + rightHip.x) / 2;
    const hipMidY = (leftHip.y + rightHip.y) / 2;
    const torsoLen = Math.hypot(shMidX - hipMidX, shMidY - hipMidY);
    if (torsoLen > 1e-4) {
      scale = torsoLen;
    }
  } else if (scaleBy === 'shoulderWidth' && leftShoulder && rightShoulder) {
    const sw = Math.hypot(leftShoulder.x - rightShoulder.x, leftShoulder.y - rightShoulder.y);
    if (sw > 1e-4) {
      scale = sw;
    }
  } else if (scaleBy === 'bodyHeight') {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const lm of landmarks) {
      if (lm && Number.isFinite(lm.y)) {
        if (lm.y < minY) minY = lm.y;
        if (lm.y > maxY) maxY = lm.y;
      }
    }
    if (Number.isFinite(minY) && Number.isFinite(maxY) && maxY - minY > 1e-4) {
      scale = maxY - minY;
    }
  }

  const normalized = landmarks.map((lm) => {
    if (!lm || !Number.isFinite(lm.x) || !Number.isFinite(lm.y)) {
      return { x: 0, y: 0, z: 0, visibility: 0 };
    }
    const zVal = Number.isFinite(lm.z) ? lm.z : 0;
    return {
      ...lm,
      x: (lm.x - origin.x) / scale,
      y: (lm.y - origin.y) / scale,
      z: (zVal - origin.z) / scale,
      visibility: lm.visibility ?? lm.score ?? lm.confidence ?? 1,
    };
  });

  return {
    landmarks: normalized,
    origin,
    scale,
    valid: validation.valid,
  };
}

/**
 * Extracts all named anatomical body segments with endpoints, midpoints, vectors, lengths, and orientation angles.
 *
 * @param {Array<Object>} landmarks - Array of 33 MediaPipe pose landmarks.
 * @param {boolean} [use3D=false] - Compute 3D segment lengths when z is reliable.
 * @returns {Record<string, { name: string, side: string, start: Object, end: Object, midpoint: Object, vector: { x: number, y: number, z: number }, length: number, angleDeg: number, confidence: number } | null>}
 */
export function extractBodySegments(landmarks, use3D = false) {
  const result = {};

  for (const segmentName of Object.keys(BODY_SEGMENTS)) {
    const seg = getSegmentLandmarks(landmarks, segmentName);
    if (!seg) {
      result[segmentName] = null;
      continue;
    }

    const dx = seg.end.x - seg.start.x;
    const dy = seg.end.y - seg.start.y;
    const dz = seg.end.z - seg.start.z;
    const length = calculateSegmentLength(landmarks, segmentName, use3D);
    // Angle in degrees relative to horizontal right (+x), image y downward
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    result[segmentName] = {
      ...seg,
      vector: { x: dx, y: dy, z: dz },
      length: length ?? 0,
      angleDeg,
    };
  }

  return result;
}
