import { recommendDrills, DRILL_DATABASE } from '../drillRecommender';

describe('drillRecommender', () => {
  test('recommendDrills maps actionable feedback categories to structured drills', () => {
    const feedback = [
      { id: 'f1', category: 'footStrike', severity: 'critical' },
      { id: 'f2', category: 'stability', severity: 'warning' },
      { id: 'f3', category: 'posture', severity: 'positive' }, // skipped
    ];

    const drills = recommendDrills(feedback);
    expect(drills).toHaveLength(2);
    expect(drills[0].targetFeedbackId).toBe('f1');
    expect(drills[1].targetFeedbackId).toBe('f2');
    expect(DRILL_DATABASE.length).toBeGreaterThanOrEqual(8);
  });

  test('recommendDrills returns empty array for invalid input', () => {
    expect(recommendDrills(null)).toEqual([]);
  });
});

