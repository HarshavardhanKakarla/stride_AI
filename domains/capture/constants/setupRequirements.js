/**
 * @fileoverview Pre-recording setup validation thresholds and recording constraints.
 */

export const RECORDING_CONFIG = Object.freeze({
  MIN_RESOLUTION: '720p',
  TARGET_FPS: 30,
  MAX_DURATION_SEC: 60,
  MAX_DURATION_MS: 60000,
});

export const SETUP_REQUIREMENTS = Object.freeze({
  MIN_CONFIDENCE: 0.65,
  MIN_VISIBLE_LANDMARKS: 25,
  MIN_LIGHTING_SCORE: 0.5,
  BODY_BOUNDS: {
    side: { minX: 0.15, maxX: 0.85, minY: 0.05, maxY: 0.95 },
    front: { minX: 0.2, maxX: 0.8, minY: 0.05, maxY: 0.95 },
    rear: { minX: 0.2, maxX: 0.8, minY: 0.05, maxY: 0.95 },
  },
});

