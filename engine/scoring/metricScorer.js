/**
 * @fileoverview Individual metric scoring with exponential decay outside ideal range.
 */

/**
 * Scores a single biomechanical metric from 0 to 100.
 * - Inside [idealMin, idealMax] -> 90..100 (100 at midpoint)
 * - Outside -> 89 at boundary decaying exponentially toward 0
 *
 * @param {number} value
 * @param {number} idealMin
 * @param {number} idealMax
 * @returns {number} Integer score [0, 100]
 */
export function scoreMetric(value, idealMin, idealMax) {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;

  if (value >= idealMin && value <= idealMax) {
    const center = (idealMin + idealMax) / 2;
    const halfRange = (idealMax - idealMin) / 2;
    if (halfRange <= 0) return 100;
    const deviation = Math.abs(value - center) / halfRange;
    return Math.round(100 - deviation * 10);
  }

  const nearestBound = value < idealMin ? idealMin : idealMax;
  const distance = Math.abs(value - nearestBound);
  const range = Math.max(1e-3, idealMax - idealMin);
  const normalizedDistance = distance / range;

  const score = Math.round(89 * Math.exp(-1.5 * normalizedDistance));
  return Math.max(0, Math.min(89, score));
}

