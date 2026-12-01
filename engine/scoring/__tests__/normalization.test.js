import { normalizeScore, getScoreLabel, getScoreColor } from '../normalization';

describe('normalization', () => {
  test('normalizeScore clamps and scales into [0, 100]', () => {
    expect(normalizeScore(50, 0, 100)).toBe(50);
    expect(normalizeScore(150, 0, 100)).toBe(100);
    expect(normalizeScore(-10, 0, 100)).toBe(0);
    expect(normalizeScore(NaN, 0, 100)).toBe(0);
  });

  test('getScoreLabel maps score tiers accurately', () => {
    expect(getScoreLabel(95)).toBe('Excellent');
    expect(getScoreLabel(80)).toBe('Good');
    expect(getScoreLabel(65)).toBe('Fair');
    expect(getScoreLabel(45)).toBe('Needs Work');
    expect(getScoreLabel(20)).toBe('Poor');
  });

  test('getScoreColor returns expected hex color tokens', () => {
    expect(getScoreColor(92)).toBe('#10B981');
    expect(getScoreColor(78)).toBe('#3B82F6');
    expect(getScoreColor(62)).toBe('#F59E0B');
    expect(getScoreColor(42)).toBe('#F97316');
    expect(getScoreColor(20)).toBe('#EF4444');
  });
});

