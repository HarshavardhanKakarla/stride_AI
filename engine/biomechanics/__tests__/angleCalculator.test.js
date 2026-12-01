import {
  calculateAngle,
  getKneeFlexion,
  getHipExtension,
  getTorsoLean,
  calculateAllJointAngles,
} from '../angleCalculator';
const { createNeutralLandmarks } = require('../../../scripts/generate-test-data');

describe('angleCalculator', () => {
  test('calculateAngle returns 90°, 180°, and 0° for canonical vectors', () => {
    expect(calculateAngle({ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 0 })).toBeCloseTo(90, 4);
    expect(calculateAngle({ x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 })).toBeCloseTo(180, 4);
    expect(calculateAngle({ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 2, y: 0 })).toBeCloseTo(0, 4);
  });

  test('calculateAngle handles 3D coordinates when use3D is true', () => {
    const angle = calculateAngle(
      { x: 0, y: 0, z: 1 },
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      true
    );
    expect(angle).toBeCloseTo(90, 4);
  });

  test('calculateAngle returns 0 on missing or degenerate points', () => {
    expect(calculateAngle(null, { x: 0, y: 0 }, { x: 1, y: 0 })).toBe(0);
    expect(calculateAngle({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 })).toBe(0);
  });

  test('calculateAllJointAngles computes all 10 joint metrics on a valid pose', () => {
    const landmarks = createNeutralLandmarks();
    const angles = calculateAllJointAngles(landmarks);
    expect(angles.kneeFlexionLeft).toBeGreaterThanOrEqual(0);
    expect(angles.hipExtensionLeft).toBeGreaterThan(90);
    expect(angles.torsoLean).toBeGreaterThanOrEqual(0);
    expect(Object.keys(angles)).toHaveLength(10);
  });

  test('getKneeFlexion and getHipExtension and getTorsoLean return finite numbers', () => {
    const landmarks = createNeutralLandmarks();
    expect(Number.isFinite(getKneeFlexion(landmarks, 'right'))).toBe(true);
    expect(Number.isFinite(getHipExtension(landmarks, 'right'))).toBe(true);
    expect(getTorsoLean(landmarks)).toBeCloseTo(7, 0);
  });
});

