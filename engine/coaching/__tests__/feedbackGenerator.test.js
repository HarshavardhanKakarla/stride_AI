import { generateFeedback } from '../feedbackGenerator';

describe('feedbackGenerator', () => {
  test('generates positive feedback for an ideal runner profile', () => {
    const analysis = {
      cameraAngle: 'side',
      posture: { torsoLean: 8, headAlignment: 3, pelvicDrop: 2 },
      gait: { cadence: 180, verticalOscillation: 7.2, groundContactTime: 225 },
      symmetry: { overallSymmetry: 95 },
      footStrike: { overstriding: false, dominant: 'midfoot', midfoot: 90 },
      armMechanics: { crossoverDetected: false },
      kneeTracking: { maxValgusDeg: 3 },
      events: [],
    };

    const feedback = generateFeedback(analysis, { overall: 92 });
    expect(feedback.length).toBeGreaterThan(0);
    expect(feedback.some((f) => f.severity === 'positive')).toBe(true);
    expect(feedback.some((f) => f.severity === 'critical')).toBe(false);
  });

  test('generates critical overstriding and warning pelvic drop feedback', () => {
    const analysis = {
      cameraAngle: 'side',
      posture: { torsoLean: 18, headAlignment: 9, pelvicDrop: 7.5, pelvicDropSide: 'left', pelvicDropFrame: 12 },
      gait: { cadence: 155, verticalOscillation: 10.5, groundContactTime: 295 },
      symmetry: { overallSymmetry: 78 },
      footStrike: {
        overstriding: true,
        overstrideDistance: 0.19,
        overstrideSeverity: 'severe',
        worstOverstrideFrame: 8,
        dominant: 'heel',
        heel: 85,
      },
      armMechanics: { crossoverDetected: true, crossoverSide: 'left', crossoverCount: 14 },
      kneeTracking: { maxValgusDeg: 10 },
      events: [],
    };

    const feedback = generateFeedback(analysis, { overall: 60 });
    const critical = feedback.find((f) => f.severity === 'critical');
    expect(critical).toBeTruthy();
    expect(critical.id).toBe('foot_overstride_critical');
    expect(critical.frameIndex).toBe(8);
    expect(critical.drill).toBeTruthy();
  });

  test('returns empty array for null analysis', () => {
    expect(generateFeedback(null)).toEqual([]);
  });
});

