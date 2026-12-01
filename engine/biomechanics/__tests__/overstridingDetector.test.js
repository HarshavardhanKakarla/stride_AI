import {
  measureFootLandingDistance,
  getOverstrideScore,
  detectOverstriding,
} from '../overstridingDetector';
import { LandmarkIndex } from '../../../contracts/LandmarkContract';
import { GaitEventType } from '../../../contracts/GaitEventContract';
const { createNeutralLandmarks } = require('../../../scripts/generate-test-data');

describe('overstridingDetector', () => {
  test('measureFootLandingDistance computes absolute horizontal offset', () => {
    expect(measureFootLandingDistance({ x: 0.65 }, { x: 0.5 })).toBeCloseTo(0.15, 3);
    expect(measureFootLandingDistance(null, { x: 0.5 })).toBe(0);
  });

  test('getOverstrideScore returns 100 for compact landing and 20 for severe', () => {
    expect(getOverstrideScore(0.03)).toBe(100);
    expect(getOverstrideScore(0.30)).toBe(20);
    expect(getOverstrideScore(0.15)).toBe(60);
  });

  test('detectOverstriding identifies severe overstriding when ankle is far ahead of CoM', () => {
    const pose = createNeutralLandmarks();
    pose[LandmarkIndex.LEFT_ANKLE].x = 0.72; // far ahead of CoM (~0.5)
    const frames = [{ frameIndex: 5, landmarks: pose }];
    const events = [{ type: GaitEventType.LEFT_FOOT_CONTACT, frameIndex: 5, side: 'left' }];

    const result = detectOverstriding(frames, events);
    expect(result.detected).toBe(true);
    expect(result.severity).toBe('severe');
    expect(result.worstFrameIndex).toBe(5);
    expect(result.score).toBeLessThan(50);
  });
});

