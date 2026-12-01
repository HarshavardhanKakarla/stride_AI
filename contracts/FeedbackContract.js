/**
 * @fileoverview Coaching feedback & drill recommendation contract.
 */

/**
 * Coaching priority level.
 * @readonly
 * @enum {string}
 */
export const FeedbackSeverity = Object.freeze({
  POSITIVE: 'positive',
  INFO: 'info',
  WARNING: 'warning',
  CRITICAL: 'critical',
});

/**
 * @typedef {object} DrillRecommendation
 * @property {string} id Drill identifier
 * @property {string} name Drill display name
 * @property {string} prescription Sets/reps/duration guidance
 * @property {string} instruction Concise step-by-step execution cue
 */

/**
 * @typedef {object} FeedbackContract
 * @property {string} id Unique feedback item ID
 * @property {string} runId Associated run ID
 * @property {string} metricKey Related biomechanical metric key
 * @property {string} category Score category key
 * @property {FeedbackSeverity} severity Priority / status severity
 * @property {string} title Short actionable headline
 * @property {string} explanation Why this pattern matters for efficiency or injury risk
 * @property {string} cue Immediate in-run form cue
 * @property {number} priority Sort order (1 = highest priority)
 * @property {DrillRecommendation|null} drill Optional targeted corrective drill
 * @property {number[]} relatedFrameIndices Video frames demonstrating the observation
 */

/**
 * Creates a normalized FeedbackContract item.
 *
 * @param {Partial<FeedbackContract> & { id: string, runId: string, title: string }} input
 * @returns {FeedbackContract}
 */
export function createFeedbackItem(input) {
  if (!input || !input.id || !input.runId || !input.title) {
    throw new Error('createFeedbackItem requires id, runId, and title');
  }

  return {
    id: input.id,
    runId: input.runId,
    metricKey: input.metricKey || 'general',
    category: input.category || 'posture',
    severity: Object.values(FeedbackSeverity).includes(input.severity)
      ? input.severity
      : FeedbackSeverity.INFO,
    title: input.title,
    explanation: input.explanation || '',
    cue: input.cue || '',
    priority: Number.isFinite(input.priority) ? input.priority : 5,
    drill: input.drill || null,
    relatedFrameIndices: Array.isArray(input.relatedFrameIndices) ? input.relatedFrameIndices : [],
  };
}
