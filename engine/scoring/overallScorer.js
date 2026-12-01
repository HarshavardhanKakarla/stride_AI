/**
 * @fileoverview Overall weighted StrideAI score computation.
 */

export const OVERALL_WEIGHTS = Object.freeze({
  posture: 0.20,
  stability: 0.20,
  symmetry: 0.20,
  footStrike: 0.20,
  efficiency: 0.20,
});

/**
 * Computes weighted overall score [0, 100] from the 5 category subscores.
 *
 * @param {{posture:number, stability:number, symmetry:number, footStrike:number, efficiency:number}} categoryScores
 * @param {Record<string, number>} [weights=OVERALL_WEIGHTS]
 * @returns {number} Integer score [0, 100]
 */
export function computeOverallScore(categoryScores, weights = OVERALL_WEIGHTS) {
  if (!categoryScores || typeof categoryScores !== 'object') return 0;

  let weightedSum = 0;
  let totalWeight = 0;

  for (const [cat, weight] of Object.entries(weights)) {
    const val = categoryScores[cat];
    if (typeof val === 'number' && !Number.isNaN(val)) {
      weightedSum += val * weight;
      totalWeight += weight;
    }
  }

  if (totalWeight <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(weightedSum / totalWeight)));
}

