/**
 * @fileoverview Exportable PDF biomechanical report contract.
 */

/**
 * Export format types supported by StrideAI reporting.
 * @readonly
 * @enum {string}
 */
export const ReportFormat = Object.freeze({
  PDF: 'pdf',
  JSON: 'json',
});

/**
 * @typedef {object} ReportContract
 * @property {string} id Unique report ID
 * @property {string} runId Associated run ID
 * @property {string} title Report document title
 * @property {ReportFormat} format Output file format
 * @property {string} fileUri Local URI to generated report file
 * @property {number} fileSizeBytes File size in bytes
 * @property {string} createdAt ISO 8601 generation timestamp
 * @property {boolean} includesKeyFrames Whether annotated video keyframe snapshots are embedded
 * @property {boolean} includesDrills Whether corrective coaching drills are included
 * @property {string} summarySnapshot Brief plain-text summary included in report metadata
 */

/**
 * Creates a normalized ReportContract instance.
 *
 * @param {Partial<ReportContract> & { id: string, runId: string, fileUri: string }} input
 * @returns {ReportContract}
 */
export function createReportRecord(input) {
  if (!input || !input.id || !input.runId || !input.fileUri) {
    throw new Error('createReportRecord requires id, runId, and fileUri');
  }

  return {
    id: input.id,
    runId: input.runId,
    title: input.title || 'StrideAI Biomechanical Report',
    format: Object.values(ReportFormat).includes(input.format) ? input.format : ReportFormat.PDF,
    fileUri: input.fileUri,
    fileSizeBytes: Number.isFinite(input.fileSizeBytes) ? input.fileSizeBytes : 0,
    createdAt: input.createdAt || new Date().toISOString(),
    includesKeyFrames: Boolean(input.includesKeyFrames ?? true),
    includesDrills: Boolean(input.includesDrills ?? true),
    summarySnapshot: input.summarySnapshot || '',
  };
}
