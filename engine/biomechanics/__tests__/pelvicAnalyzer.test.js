import {
  getWorstPelvicDropFrame,
  getPelvicStabilityScore,
  analyzePelvicDrop,
  analyzePelvicRotation,
} from '../pelvicAnalyzer';
const { generatePatternData, PATTERNS } = require('../../../scripts/generate-test-data');

describe('pelvicAnalyzer', () => {
  test('getPelvicStabilityScore returns 100 for zero drop and decreases with drop', () => {
    expect(getPelvicStabilityScore([0, 0, 0])).toBe(100);
    expect(getPelvicStabilityScore([10, 10])).toBe(40);
    expect(getPelvicStabilityScore([])).toBe(100);
  });

  test('analyzePelvicDrop detects severe pelvic drop in PELVIC_DROP pattern vs IDEAL_RUNNER', () => {
    const ideal = generatePatternData(PATTERNS.IDEAL_RUNNER, { frameCount: 60 });
    const drop = generatePatternData(PATTERNS.PELVIC_DROP, { frameCount: 60 });

    const idealRes = analyzePelvicDrop(ideal.frames);
    const dropRes = analyzePelvicDrop(drop.frames);

    expect(dropRes.maxDrop).toBeGreaterThan(idealRes.maxDrop);
    expect(dropRes.stabilityScore).toBeLessThan(idealRes.stabilityScore);
  });

  test('getWorstPelvicDropFrame and analyzePelvicRotation return expected shapes', () => {
    const data = generatePatternData(PATTERNS.PELVIC_DROP, { frameCount: 30 });
    const worst = getWorstPelvicDropFrame(data.frames);
    expect(['left', 'right']).toContain(worst.side);
    expect(worst.maxDrop).toBeGreaterThan(0);

    const rot = analyzePelvicRotation(data.frames);
    expect(rot.maxRotationDeg).toBeGreaterThanOrEqual(rot.avgRotationDeg);
  });
});

