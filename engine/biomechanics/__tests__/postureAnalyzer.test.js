import {
  analyzeHeadPosition,
  analyzeTorsoLean,
  analyzeShoulderLevel,
  analyzePelvicPosition,
  analyzePosture,
} from '../postureAnalyzer';
import { LandmarkIndex } from '../../../contracts/LandmarkContract';
const { createNeutralLandmarks, generatePatternData, PATTERNS } = require('../../../scripts/generate-test-data');

describe('postureAnalyzer', () => {
  test('individual posture helpers return 0 for empty/missing landmarks', () => {
    expect(analyzeHeadPosition([])).toBe(0);
    expect(analyzeTorsoLean([])).toBe(0);
    expect(analyzeShoulderLevel([])).toBe(0);
    expect(analyzePelvicPosition([])).toBe(0);
  });

  test('analyzeShoulderLevel detects shoulder tilt', () => {
    const pose = createNeutralLandmarks();
    pose[LandmarkIndex.LEFT_SHOULDER].y = 0.30;
    pose[LandmarkIndex.RIGHT_SHOULDER].y = 0.34;
    expect(analyzeShoulderLevel(pose)).toBeGreaterThan(5);
  });

  test('analyzePosture computes summary metrics for IDEAL_RUNNER', () => {
    const data = generatePatternData(PATTERNS.IDEAL_RUNNER, { frameCount: 30 });
    const summary = analyzePosture(data.frames, 'side');

    expect(summary.torsoLean).toBeGreaterThan(4);
    expect(summary.torsoLean).toBeLessThan(12);
    expect(summary.shoulderStability).toBeGreaterThan(80);
    expect(summary.cameraAngle).toBe('side');
  });
});

