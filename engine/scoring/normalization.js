/**
 * @fileoverview Score normalization, semantic labels, and color mapping.
 */

/**
 * Clamps and normalizes a raw score into [0, 100].
 *
 * @param {number} rawScore
 * @param {number} [min=0]
 * @param {number} [max=100]
 * @returns {number}
 */
export function normalizeScore(rawScore, min = 0, max = 100) {
  if (typeof rawScore !== 'number' || Number.isNaN(rawScore)) return 0;
  if (max <= min) return 0;
  const pct = ((rawScore - min) / (max - min)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

/**
 * Maps a 0-100 score to a human-readable tier label.
 *
 * @param {number} score
 * @returns {'Excellent'|'Good'|'Fair'|'Needs Work'|'Poor'}
 */
export function getScoreLabel(score) {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Good';
  if (score >= 60) return 'Fair';
  if (score >= 40) return 'Needs Work';
  return 'Poor';
}

/**
 * Maps a 0-100 score to a hex color token.
 *
 * @param {number} score
 * @returns {string}
 */
export function getScoreColor(score) {
  if (score >= 90) return '#10B981';
  if (score >= 75) return '#3B82F6';
  if (score >= 60) return '#F59E0B';
  if (score >= 40) return '#F97316';
  return '#EF4444';
}

