import { computeOverallScore, OVERALL_WEIGHTS } from '../overallScorer';

describe('overallScorer', () => {
  test('computeOverallScore computes weighted average across 5 categories', () => {
    const overall = computeOverallScore({
      posture: 88,
      stability: 85,
      symmetry: 80,
      footStrike: 84,
      efficiency: 82,
    });
    expect(overall).toBe(84);
  });

  test('computeOverallScore supports custom weights and partial categories', () => {
    const score = computeOverallScore({ posture: 90, efficiency: 70 }, OVERALL_WEIGHTS);
    expect(score).toBe(80);
    expect(computeOverallScore(null)).toBe(0);
  });
});

