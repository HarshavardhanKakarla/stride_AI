/**
 * @fileoverview Biomechanical analysis result contract.
 */

/**
 * Foot strike classification derived from ankle/heel kinematics.
 * @readonly
 * @enum {string}
 */
export const FootStrikeType = Object.freeze({
  HEEL: 'heel',
  MIDFOOT: 'midfoot',
  FOREFOOT: 'forefoot',
  MIXED: 'mixed',
});

/**
 * @typedef {object} KinematicsSummary
 * @property {number} cadenceSpm Steps per minute
 * @property {number} groundContactTimeMs Average ground contact time in milliseconds
 * @property {number} flightTimeMs Average flight phase duration in milliseconds
 * @property {number} verticalOscillationCm Center-of-mass vertical bounce in centimeters
 * @property {number} strideLengthM Estimated stride length in meters
 * @property {number} forwardLeanDeg Mean torso forward lean angle in degrees
 * @property {number} kneeFlexionAtStrikeDeg Knee flexion angle at initial contact in degrees
 * @property {number} peakKneeFlexionSwingDeg Peak knee flexion during swing in degrees
 * @property {number} ankleDorsiflexionAtStrikeDeg Ankle angle at foot strike in degrees
 * @property {number} hipDropDeg Peak contralateral pelvic drop in degrees
 * @property {number} overstridingCm Foot strike distance ahead of hip center in centimeters
 * @property {number} leftRightSymmetryPct Left/right symmetry percentage (0-100)
 * @property {FootStrikeType} footStrikePattern Dominant foot strike pattern
 */

/**
 * @typedef {object} JointAngleSeries
 * @property {number[]} timestampsMs Frame timestamps in ms
 * @property {number[]} leftKneeDeg Left knee angles across frames
 * @property {number[]} rightKneeDeg Right knee angles across frames
 * @property {number[]} leftHipDeg Left hip angles across frames
 * @property {number[]} rightHipDeg Right hip angles across frames
 * @property {number[]} leftAnkleDeg Left ankle angles across frames
 * @property {number[]} rightAnkleDeg Right ankle angles across frames
 * @property {number[]} trunkLeanDeg Torso lean angles across frames
 */

/**
 * @typedef {object} AnalysisContract
 * @property {string} id Unique analysis result ID
 * @property {string} runId Associated run ID
 * @property {string} engineVersion Biomechanical engine semantic version
 * @property {string} analyzedAt ISO 8601 timestamp when analysis completed
 * @property {number} frameCount Total frames analyzed
 * @property {number} strideCount Number of complete gait cycles detected
 * @property {number} confidence Overall pose & gait detection confidence (0-1)
 * @property {KinematicsSummary} summary Aggregate biomechanical summary metrics
 * @property {import('./MetricContract').MetricContract[]} metrics Individual evaluated metrics
 * @property {JointAngleSeries} jointSeries Per-frame joint angle time series
 * @property {import('./GaitEventContract').GaitEventContract[]} events Detected gait cycle events
 * @property {import('./ScoreContract').ScoreContract|null} score Computed form score breakdown
 * @property {import('./FeedbackContract').FeedbackContract[]} feedback Generated coaching cues
 */

/**
 * Creates a safe default AnalysisContract wrapper.
 *
 * @param {Partial<AnalysisContract> & { id: string, runId: string }} input
 * @returns {AnalysisContract}
 */
export function createAnalysisResult(input) {
  if (!input || !input.id || !input.runId) {
    throw new Error('createAnalysisResult requires both id and runId');
  }

  return {
    id: input.id,
    runId: input.runId,
    engineVersion: input.engineVersion || '1.0.0',
    analyzedAt: input.analyzedAt || new Date().toISOString(),
    frameCount: Number.isFinite(input.frameCount) ? input.frameCount : 0,
    strideCount: Number.isFinite(input.strideCount) ? input.strideCount : 0,
    confidence: Number.isFinite(input.confidence) ? input.confidence : 0,
    summary: input.summary || {
      cadenceSpm: 0,
      groundContactTimeMs: 0,
      flightTimeMs: 0,
      verticalOscillationCm: 0,
      strideLengthM: 0,
      forwardLeanDeg: 0,
      kneeFlexionAtStrikeDeg: 0,
      peakKneeFlexionSwingDeg: 0,
      ankleDorsiflexionAtStrikeDeg: 0,
      hipDropDeg: 0,
      overstridingCm: 0,
      leftRightSymmetryPct: 100,
      footStrikePattern: FootStrikeType.MIDFOOT,
    },
    metrics: Array.isArray(input.metrics) ? input.metrics : [],
    jointSeries: input.jointSeries || {
      timestampsMs: [],
      leftKneeDeg: [],
      rightKneeDeg: [],
      leftHipDeg: [],
      rightHipDeg: [],
      leftAnkleDeg: [],
      rightAnkleDeg: [],
      trunkLeanDeg: [],
    },
    events: Array.isArray(input.events) ? input.events : [],
    score: input.score || null,
    feedback: Array.isArray(input.feedback) ? input.feedback : [],
  };
}
