import {
  calculateVerticalOscillation,
  extractCOMTrajectory,
  getOscillationPerStride,
} from '../verticalOscillation';
import { GaitEventType } from '../../../contracts/GaitEventContract';
const { generatePatternData, PATTERNS } = require('../../../scripts/generate-test-data');

describe('verticalOscillation', () => {
  test('calculateVerticalOscillation returns 0 for < 2 positions and positive cm for displacement', () => {
    expect(calculateVerticalOscillation([])).toBe(0);
    expect(calculateVerticalOscillation([{ y: 0.5 }])).toBe(0);

    // 0.03 displacement / 0.75 * 175 = 7.0 cm
    const osc = calculateVerticalOscillation([{ y: 0.50 }, { y: 0.53 }]);
    expect(osc).toBeCloseTo(7.0, 1);
  });

  test('extractCOMTrajectory extracts CoM for every frame', () => {
    const data = generatePatternData(PATTERNS.IDEAL_RUNNER, { frameCount: 30 });
    const frames = data.frames.map((f) => ({ ...f, timestampMs: f.timestamp }));
    const traj = extractCOMTrajectory(frames);
    expect(traj).toHaveLength(30);
    expect(traj[0].x).toBeGreaterThan(0.3);
    expect(traj[0].y).toBeGreaterThan(0.3);
  });

  test('getOscillationPerStride computes oscillation between consecutive foot contacts', () => {
    const com = Array.from({ length: 25 }, (_, i) => ({
      frameIndex: i,
      y: 0.5 + 0.015 * Math.sin((2 * Math.PI * i) / 10),
    }));
    const events = [
      { type: GaitEventType.LEFT_FOOT_CONTACT, frameIndex: 0 },
      { type: GaitEventType.RIGHT_FOOT_CONTACT, frameIndex: 10 },
      { type: GaitEventType.LEFT_FOOT_CONTACT, frameIndex: 20 },
    ];
    const perStride = getOscillationPerStride(com, events);
    expect(perStride).toHaveLength(2);
    expect(perStride[0]).toBeGreaterThan(0);
  });
});

