/**
 * @fileoverview Priority ranking for coaching feedback items.
 */

export const SEVERITY_WEIGHTS = Object.freeze({
  critical: 1.0,
  warning: 0.65,
  info: 0.35,
  positive: 0.15,
});

export const CATEGORY_PRIORITY_WEIGHTS = Object.freeze({
  footStrike: 1.0,
  stability: 0.95,
  efficiency: 0.75,
  symmetry: 0.7,
  posture: 0.6,
});

/**
 * Sorts feedback items by priority = severityWeight * categoryWeight.
 *
 * @param {Array<import('../../contracts/FeedbackContract').FeedbackContract>} feedbackItems
 * @returns {Array<import('../../contracts/FeedbackContract').FeedbackContract>}
 */
export function prioritizeFeedback(feedbackItems) {
  if (!Array.isArray(feedbackItems)) return [];

  return [...feedbackItems]
    .sort((a, b) => {
      const scoreA =
        (SEVERITY_WEIGHTS[a.severity] ?? 0.3) * (CATEGORY_PRIORITY_WEIGHTS[a.category] ?? 0.5);
      const scoreB =
        (SEVERITY_WEIGHTS[b.severity] ?? 0.3) * (CATEGORY_PRIORITY_WEIGHTS[b.category] ?? 0.5);
      return scoreB - scoreA;
    })
    .map((item, idx) => ({ ...item, sortOrder: idx }));
}

/**
 * Returns top N feedback items while preserving up to 3 positive observations.
 *
 * @param {Array} sortedFeedback
 * @param {number} [maxItems=10]
 * @returns {Array}
 */
export function getTopFeedback(sortedFeedback, maxItems = 10) {
  if (!Array.isArray(sortedFeedback)) return [];
  const actionable = sortedFeedback.filter((f) => f.severity !== 'positive');
  const positives = sortedFeedback.filter((f) => f.severity === 'positive').slice(0, 3);
  return [...actionable.slice(0, Math.max(0, maxItems - positives.length)), ...positives];
}

