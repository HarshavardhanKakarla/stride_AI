import { scoreMetric } from '../metricScorer';

describe('metricScorer', () => {
  test('scoreMetric returns 100 at midpoint and 90 at ideal boundaries', () => {
    expect(scoreMetric(177.5, 170, 185)).toBe(100);
    expect(scoreMetric(170, 170, 185)).toBe(90);
    expect(scoreMetric(185, 170, 185)).toBe(90);
  });

  test('scoreMetric decays smoothly outside ideal range', () => {
    const justOutside = scoreMetric(169.9, 170, 185);
    const moderateOutside = scoreMetric(155, 170, 185);
    const farOutside = scoreMetric(100, 170, 185);

    expect(justOutside).toBeLessThanOrEqual(89);
    expect(justOutside).toBeGreaterThan(moderateOutside);
    expect(moderateOutside).toBeGreaterThan(farOutside);
    expect(farOutside).toBeGreaterThanOrEqual(0);
  });

  test('scoreMetric handles invalid inputs safely', () => {
    expect(scoreMetric(NaN, 10, 20)).toBe(0);
    expect(scoreMetric(null, 10, 20)).toBe(0);
  });
});

