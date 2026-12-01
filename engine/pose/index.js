/**
 * @fileoverview Barrel exports for StrideAI pose processing modules.
 * @module engine/pose
 */

export {
  MEDIAPIPE_LANDMARKS,
  BODY_SEGMENTS,
  getSegmentLandmarks,
  calculateSegmentLength,
} from './bodySegments.js';

export {
  normalizeLandmarks,
  validateLandmarks,
  extractBodySegments,
} from './landmarkProcessor.js';

export {
  OneEuroFilter,
  smoothLandmarkSequence,
} from './landmarkSmoother.js';

export {
  filterByConfidence,
  interpolateLowConfidence,
  getOverallConfidence,
} from './confidenceFilter.js';

export {
  normalizedToScreen,
  screenToNormalized,
  project2D,
} from './coordinateTransform.js';
