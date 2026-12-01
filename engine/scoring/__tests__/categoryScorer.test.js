import { scoreCategoryMetrics, CATEGORY_WEIGHTS } from '../categoryScorer';

describe('categoryScorer', () => {
  test('scoreCategoryMetrics computes weighted average for posture metrics', () => {
    const score = scoreCategoryMetrics(
      {
        headAlignment: 100,
        torsoLean: 80,
        shoulderStability: 90,
        pelvicStability: 90,
      },
      CATEGORY_WEIGHTS.posture
    );
    // 100*0.25 + 80*0.35 + 90*0.20 + 90*0.20 = 25 + 28 + 18 + 18 = 89
    expect(score).toBe(89);
  });

  test('scoreCategoryMetrics falls back to unweighted mean when weights omitted', () => {
    expect(scoreCategoryMetrics({ a: 80, b: 100 })).toBe(90);
  });

  test('scoreCategoryMetrics returns 0 for empty or invalid input', () => {
    expect(scoreCategoryMetrics(null)).toBe(0);
    expect(scoreCategoryMetrics({})).toBe(0);
  });
});

