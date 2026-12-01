import {
  filterByConfidence,
  interpolateLowConfidence,
  getOverallConfidence,
} from '../confidenceFilter';
import { MEDIAPIPE_LANDMARKS } from '../bodySegments';
const { createNeutralLandmarks } = require('../../../scripts/generate-test-data');

describe('confidenceFilter', () => {
  test('filterByConfidence flags low-confidence landmarks or nullifies them', () => {
    const landmarks = createNeutralLandmarks();
    landmarks[MEDIAPIPE_LANDMARKS.LEFT_ANKLE].visibility = 0.2;

    const flagged = filterByConfidence(landmarks, 0.5);
    expect(flagged[MEDIAPIPE_LANDMARKS.LEFT_ANKLE].isReliable).toBe(false);
    expect(flagged[MEDIAPIPE_LANDMARKS.NOSE].isReliable).toBe(true);

    const nullified = filterByConfidence(landmarks, 0.5, { nullify: true });
    expect(nullified[MEDIAPIPE_LANDMARKS.LEFT_ANKLE]).toBeNull();
  });

  test('interpolateLowConfidence fills short gaps linearly', () => {
    const f0 = createNeutralLandmarks();
    const f1 = createNeutralLandmarks();
    const f2 = createNeutralLandmarks();

    f0[MEDIAPIPE_LANDMARKS.LEFT_WRIST].x = 0.2;
    f2[MEDIAPIPE_LANDMARKS.LEFT_WRIST].x = 0.6;
    f1[MEDIAPIPE_LANDMARKS.LEFT_WRIST].x = 0.99;
    f1[MEDIAPIPE_LANDMARKS.LEFT_WRIST].visibility = 0.1;

    const result = interpolateLowConfidence([f0, f1, f2], 0.5, 5);
    expect(result[1][MEDIAPIPE_LANDMARKS.LEFT_WRIST].x).toBeCloseTo(0.4, 3);
    expect(result[1][MEDIAPIPE_LANDMARKS.LEFT_WRIST].interpolated).toBe(true);
  });

  test('getOverallConfidence computes summary statistics', () => {
    const landmarks = createNeutralLandmarks();
    landmarks[MEDIAPIPE_LANDMARKS.RIGHT_HEEL].visibility = 0.1;
    const summary = getOverallConfidence(landmarks, { keyOnly: true, threshold: 0.5 });

    expect(summary.totalCount).toBe(19);
    expect(summary.reliableCount).toBe(18);
    expect(summary.lowConfidenceIndices).toContain(MEDIAPIPE_LANDMARKS.RIGHT_HEEL);
    expect(summary.overall).toBeGreaterThan(0.8);
  });
});

