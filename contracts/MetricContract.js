/**
 * @fileoverview Individual biomechanical metric contract.
 */

/**
 * Status classification for an evaluated metric relative to optimal reference ranges.
 * @readonly
 * @enum {string}
 */
export const MetricStatus = Object.freeze({
  OPTIMAL: 'optimal',
  BORDERLINE: 'borderline',
  OUT_OF_RANGE: 'out_of_range',
});

/**
 * @typedef {object} MetricRange
 * @property {number} min Lower bound of optimal range
 * @property {number} max Upper bound of optimal range
 */

/**
 * @typedef {object} MetricContract
 * @property {string} key Machine-readable metric identifier (e.g. 'cadenceSpm')
 * @property {string} label Human-readable metric name
 * @property {number} value Measured numeric value
 * @property {string} unit Display unit (e.g. 'spm', 'ms', 'deg', 'cm', '%')
 * @property {MetricRange} optimalRange Target optimal band for recreational/trained runners
 * @property {MetricStatus} status Classification against optimalRange
 * @property {number} score Normalized 0-100 score for this metric
 * @property {'left'|'right'|'bilateral'} side Body side measured
 * @property {string} description Short explanation of what the metric measures
 */

/**
 * Evaluates a numeric value against an optimal range.
 *
 * @param {number} value
 * @param {MetricRange} optimalRange
 * @param {number} [toleranceRatio=0.15] Fractional margin outside optimal before out_of_range
 * @returns {MetricStatus}
 */
export function evaluateMetricStatus(value, optimalRange, toleranceRatio = 0.15) {
  if (!Number.isFinite(value) || !optimalRange) {
    return MetricStatus.BORDERLINE;
  }

  const { min, max } = optimalRange;
  if (value >= min && value <= max) {
    return MetricStatus.OPTIMAL;
  }

  const span = Math.max(1, max - min);
  const margin = span * toleranceRatio;
  if (value >= min - margin && value <= max + margin) {
    return MetricStatus.BORDERLINE;
  }

  return MetricStatus.OUT_OF_RANGE;
}
