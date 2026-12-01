import {
  calculateSymmetryIndex,
  analyzeArmSwingSymmetry,
  analyzeLegSymmetry,
  analyzeFootPlacementSymmetry,
} from '../symmetryAnalyzer';
const { generatePatternData, PATTERNS } = require('../../../scripts/generate-test-data');

describe('symmetryAnalyzer', () => {
  test('calculateSymmetryIndex returns 0 for equal left and right values', () => {
    expect(calculateSymmetryIndex(10, 10)).toBe(0);
    expect(calculateSymmetryIndex(0, 0)).toBe(0);
    expect(calculateSymmetryIndex(12, 8)).toBe(40);
  });

  test('analyzeArmSwingSymmetry detects asymmetry when left/right wrist amplitudes differ', () => {
    const frames = [
      { landmarks: Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5 })) },
      { landmarks: Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5 })) },
    ];
    // Left wrist swings 0.12 vertically, right wrist swings 0.04
    frames[0].landmarks[15] = { x: 0.4, y: 0.40 };
    frames[1].landmarks[15] = { x: 0.4, y: 0.52 };
    frames[0].landmarks[16] = { x: 0.6, y: 0.44 };
    frames[1].landmarks[16] = { x: 0.6, y: 0.48 };

    const res = analyzeArmSwingSymmetry(frames);
    expect(res.leftAmplitude).toBeCloseTo(0.12, 3);
    expect(res.rightAmplitude).toBeCloseTo(0.04, 3);
    expect(res.symmetryIndex).toBe(100);
  });

  test('analyzeLegSymmetry detects higher asymmetry in ASYMMETRIC pattern vs IDEAL_RUNNER', () => {
    const ideal = generatePatternData(PATTERNS.IDEAL_RUNNER, { frameCount: 90 });
    const asym = generatePatternData(PATTERNS.ASYMMETRIC, { frameCount: 90 });

    const idealLeg = analyzeLegSymmetry(ideal.frames);
    const asymLeg = analyzeLegSymmetry(asym.frames);

    expect(asymLeg.symmetryIndex).toBeGreaterThan(idealLeg.symmetryIndex);
  });

  test('analyzeLegSymmetry and analyzeFootPlacementSymmetry return bounded symmetry indices', () => {
    const ideal = generatePatternData(PATTERNS.IDEAL_RUNNER, { frameCount: 60 });
    const leg = analyzeLegSymmetry(ideal.frames);
    const foot = analyzeFootPlacementSymmetry(ideal.frames);

    expect(leg.symmetryIndex).toBeGreaterThanOrEqual(0);
    expect(foot.symmetryIndex).toBeGreaterThanOrEqual(0);
  });
});

