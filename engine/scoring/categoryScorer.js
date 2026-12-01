/**
 * @fileoverview Category score aggregation using configurable biomechanics weights.
 */

export const CATEGORY_WEIGHTS = Object.freeze({
  posture: {
    headAlignment: 0.25,
    torsoLean: 0.35,
    shoulderStability: 0.20,
    pelvicStability: 0.20,
  },
  stability: {
    pelvicStability: 0.40,
    shoulderStability: 0.25,
    pelvicDrop: 0.35,
  },
  symmetry: {
    overallSymmetry: 0.60,
    armSwingSymmetry: 0.40,
  },
  footStrike: {
    footStrikeType: 0.45,
    overstriding: 0.55,
  },
  efficiency: {
    cadence: 0.35,
    verticalOscillation: 0.30,
    groundContactTime: 0.20,
    strideLength: 0.15,
  },
});

/**
 * Computes weighted average score (0-100) for a category from metric scores.
 *
 * @param {Record<string, number>} metrics Map of metricName -> score [0, 100]
 * @param {Record<string, number>} [weights] Map of metricName -> weight
 * @returns {number} Integer score [0, 100]
 */
export function scoreCategoryMetrics(metrics, weights) {
  if (!metrics || typeof metrics !== 'object') return 0;

  const entries = weights
    ? Object.entries(weights).filter(([key]) => typeof metrics[key] === 'number')
    : Object.entries(metrics).map(([key]) => [key, 1]);

  if (entries.length === 0) {
    const vals = Object.values(metrics).filter((v) => typeof v === 'number');
    if (vals.length === 0) return 0;
    return Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
  }

  let weightedSum = 0;
  let totalWeight = 0;
  for (const [key, w] of entries) {
    weightedSum += metrics[key] * w;
    totalWeight += w;
  }

  if (totalWeight <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(weightedSum / totalWeight)));
}

