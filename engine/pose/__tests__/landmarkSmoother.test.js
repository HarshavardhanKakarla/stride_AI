import { OneEuroFilter, smoothLandmarkSequence } from '../landmarkSmoother';
const { generatePatternData, PATTERNS } = require('../../../scripts/generate-test-data');

describe('landmarkSmoother', () => {
  test('OneEuroFilter reduces high-frequency jitter on a constant signal', () => {
    const filter = new OneEuroFilter({ minCutoff: 1.0, beta: 0.007, freq: 30 });
    const noisy = [0.5, 0.54, 0.46, 0.53, 0.47, 0.52, 0.48, 0.51];
    const outputs = noisy.map((v, i) => filter.filter(v, i / 30));

    // Variance of filtered tail should be smaller than raw jitter
    const rawDiff = Math.abs(noisy[1] - noisy[2]);
    const filteredDiff = Math.abs(outputs[6] - outputs[7]);
    expect(filteredDiff).toBeLessThan(rawDiff);
  });

  test('OneEuroFilter reset clears internal state', () => {
    const filter = new OneEuroFilter();
    filter.filter(10, 0);
    filter.filter(20, 0.033);
    filter.reset();
    expect(filter.filter(0.25, 0)).toBeCloseTo(0.25, 5);
  });

  test('smoothLandmarkSequence preserves frame count and structure for wrapped frames', () => {
    const data = generatePatternData(PATTERNS.IDEAL_RUNNER, { frameCount: 30 });
    const smoothed = smoothLandmarkSequence(data.frames, { fps: 30 });
    expect(smoothed).toHaveLength(30);
    expect(smoothed[0].landmarks).toHaveLength(33);
    expect(smoothed[0].frameIndex).toBe(0);
  });

  test('smoothLandmarkSequence handles empty input gracefully', () => {
    expect(smoothLandmarkSequence([])).toEqual([]);
    expect(smoothLandmarkSequence(null)).toEqual([]);
  });
});

