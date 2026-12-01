/**
 * @fileoverview Form Score contract with category breakdown and letter/tier grading.
 */

/**
 * Score evaluation categories contributing to overall running form score.
 * @readonly
 * @enum {string}
 */
export const ScoreCategory = Object.freeze({
  POSTURE: 'posture',
  CADENCE_TIMING: 'cadence_timing',
  STRIDE_MECHANICS: 'stride_mechanics',
  SYMMETRY: 'symmetry',
  IMPACT_EFFICIENCY: 'impact_efficiency',
});

/**
 * Qualitative form grade bands.
 * @readonly
 * @enum {string}
 */
export const ScoreBand = Object.freeze({
  ELITE: 'elite',
  STRONG: 'strong',
  DEVELOPING: 'developing',
  NEEDS_ATTENTION: 'needs_attention',
});

/**
 * @typedef {object} CategoryScore
 * @property {ScoreCategory} category Category identifier
 * @property {string} label Display title for the category
 * @property {number} score Normalized category score (0-100)
 * @property {number} weight Relative contribution weight (0-1, sum across categories = 1)
 * @property {string} summary Concise one-line category takeaway
 */

/**
 * @typedef {object} ScoreContract
 * @property {string} id Unique score record ID
 * @property {string} runId Associated run ID
 * @property {number} overallScore Weighted overall form score (0-100)
 * @property {ScoreBand} band Qualitative tier derived from overallScore
 * @property {CategoryScore[]} categories Per-category score breakdown
 * @property {string} computedAt ISO 8601 timestamp
 */

/**
 * Derives the qualitative ScoreBand for a 0-100 numeric score.
 *
 * @param {number} score
 * @returns {ScoreBand}
 */
export function getScoreBand(score) {
  if (score >= 85) return ScoreBand.ELITE;
  if (score >= 70) return ScoreBand.STRONG;
  if (score >= 50) return ScoreBand.DEVELOPING;
  return ScoreBand.NEEDS_ATTENTION;
}

/**
 * Computes weighted overall score from category scores.
 *
 * @param {CategoryScore[]} categories
 * @returns {number}
 */
export function computeWeightedScore(categories) {
  if (!Array.isArray(categories) || categories.length === 0) {
    return 0;
  }
  const totals = categories.reduce(
    (acc, item) => {
      const weight = Number.isFinite(item.weight) && item.weight > 0 ? item.weight : 0;
      const score = Number.isFinite(item.score) ? Math.max(0, Math.min(100, item.score)) : 0;
      return {
        weightedSum: acc.weightedSum + score * weight,
        totalWeight: acc.totalWeight + weight,
      };
    },
    { weightedSum: 0, totalWeight: 0 }
  );

  if (totals.totalWeight <= 0) {
    return 0;
  }
  return Math.round(totals.weightedSum / totals.totalWeight);
}
