import {
  validateLandmarks,
  normalizeLandmarks,
  extractBodySegments,
} from '../landmarkProcessor';
import { MEDIAPIPE_LANDMARKS } from '../bodySegments';
const { createNeutralLandmarks } = require('../../../scripts/generate-test-data');

describe('landmarkProcessor', () => {
  test('validateLandmarks passes for a valid 33-point neutral pose', () => {
    const landmarks = createNeutralLandmarks();
    const res = validateLandmarks(landmarks);
    expect(res.valid).toBe(true);
    expect(res.validCount).toBe(33);
    expect(res.errors).toHaveLength(0);
    expect(res.confidence).toBeGreaterThan(0.8);
  });

  test('validateLandmarks fails on non-array or incomplete landmarks', () => {
    expect(validateLandmarks(null).valid).toBe(false);
    expect(validateLandmarks([]).valid).toBe(false);

    const partial = createNeutralLandmarks().slice(0, 10);
    const res = validateLandmarks(partial);
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThan(0);
  });

  test('validateLandmarks flags missing essential joints when visibility is low', () => {
    const landmarks = createNeutralLandmarks();
    landmarks[MEDIAPIPE_LANDMARKS.LEFT_KNEE].visibility = 0.05;
    const res = validateLandmarks(landmarks, { minVisibility: 0.3, requireEssential: true });
    expect(res.valid).toBe(false);
    expect(res.missingIndices).toContain(MEDIAPIPE_LANDMARKS.LEFT_KNEE);
  });

  test('normalizeLandmarks centers at hip midpoint and scales by torso length', () => {
    const landmarks = createNeutralLandmarks();
    const res = normalizeLandmarks(landmarks, { scaleBy: 'torso', centerAtHips: true });
    expect(res.valid).toBe(true);
    expect(res.scale).toBeGreaterThan(0.1);

    const lh = res.landmarks[MEDIAPIPE_LANDMARKS.LEFT_HIP];
    const rh = res.landmarks[MEDIAPIPE_LANDMARKS.RIGHT_HIP];
    const midHipX = (lh.x + rh.x) / 2;
    const midHipY = (lh.y + rh.y) / 2;
    expect(midHipX).toBeCloseTo(0, 5);
    expect(midHipY).toBeCloseTo(0, 5);
  });

  test('extractBodySegments returns all expected segments with positive lengths', () => {
    const landmarks = createNeutralLandmarks();
    const segments = extractBodySegments(landmarks);
    expect(segments.TORSO).toBeTruthy();
    expect(segments.TORSO.length).toBeGreaterThan(0.1);
    expect(segments.LEFT_THIGH.length).toBeGreaterThan(0.05);
    expect(segments.RIGHT_SHANK.length).toBeGreaterThan(0.05);
  });
});

