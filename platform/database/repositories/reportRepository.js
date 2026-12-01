/**
 * @fileoverview Repository for persisted PDF/JSON biomechanical reports.
 */

import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../index';
import { createReportRecord } from '../../../contracts/ReportContract';

/**
 * Maps a raw SQLite row from `reports` into a ReportContract object.
 *
 * @param {Record<string, any>} row
 * @returns {import('../../../contracts/ReportContract').ReportContract}
 */
function mapRowToReport(row) {
  return {
    id: row.id,
    runId: row.run_id,
    title: row.title,
    format: row.format,
    fileUri: row.file_uri,
    fileSizeBytes: Number(row.file_size_bytes) || 0,
    createdAt: row.created_at,
    includesKeyFrames: Boolean(row.includes_key_frames),
    includesDrills: Boolean(row.includes_drills),
    summarySnapshot: row.summary_snapshot || '',
  };
}

/**
 * Persists metadata for a generated biomechanical report.
 *
 * @param {Partial<import('../../../contracts/ReportContract').ReportContract> & { runId: string, fileUri: string }} input
 * @returns {Promise<import('../../../contracts/ReportContract').ReportContract>}
 */
export async function saveReport(input) {
  const db = getDatabase();
  const report = createReportRecord({
    ...input,
    id: input.id || uuidv4(),
  });

  await db.runAsync(
    `INSERT OR REPLACE INTO reports (
      id, run_id, title, format, file_uri, file_size_bytes,
      created_at, includes_key_frames, includes_drills, summary_snapshot
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      report.id,
      report.runId,
      report.title,
      report.format,
      report.fileUri,
      report.fileSizeBytes,
      report.createdAt,
      report.includesKeyFrames ? 1 : 0,
      report.includesDrills ? 1 : 0,
      report.summarySnapshot,
    ]
  );

  return report;
}

/**
 * Retrieves all generated reports associated with a run, newest first.
 *
 * @param {string} runId
 * @returns {Promise<import('../../../contracts/ReportContract').ReportContract[]>}
 */
export async function getReportsByRunId(runId) {
  if (!runId) return [];
  const db = getDatabase();
  const rows = await db.getAllAsync(
    'SELECT * FROM reports WHERE run_id = ? ORDER BY created_at DESC;',
    [runId]
  );
  return rows.map(mapRowToReport);
}

export const reportRepository = {
  save: saveReport,
  getByRunId: getReportsByRunId,
};
