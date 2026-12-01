import { prioritizeFeedback, getTopFeedback } from '../prioritizer';

describe('prioritizer', () => {
  test('prioritizeFeedback ranks critical footStrike ahead of info posture and positive', () => {
    const items = [
      { id: '1', severity: 'positive', category: 'posture' },
      { id: '2', severity: 'info', category: 'posture' },
      { id: '3', severity: 'critical', category: 'footStrike' },
      { id: '4', severity: 'warning', category: 'stability' },
    ];

    const sorted = prioritizeFeedback(items);
    expect(sorted[0].id).toBe('3');
    expect(sorted[1].id).toBe('4');
    expect(sorted[sorted.length - 1].id).toBe('1');
  });

  test('getTopFeedback limits items while keeping up to 3 positives', () => {
    const items = [
      { id: 'a1', severity: 'warning' },
      { id: 'a2', severity: 'warning' },
      { id: 'p1', severity: 'positive' },
      { id: 'p2', severity: 'positive' },
      { id: 'p3', severity: 'positive' },
      { id: 'p4', severity: 'positive' },
    ];
    const top = getTopFeedback(items, 5);
    expect(top).toHaveLength(5);
    expect(top.filter((f) => f.severity === 'positive')).toHaveLength(3);
  });
});

