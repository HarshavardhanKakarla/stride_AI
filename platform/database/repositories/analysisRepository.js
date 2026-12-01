/**
 * @fileoverview Repository for persisting and hydrating full biomechanical analysis records
 * across `analysis_results`, `gait_events`, `scores`, and `feedback` tables.
 */

import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../index';
import { createAnalysisResult } from '../../../contracts/AnalysisContract';

/**
 * Safely parses JSON text with a fallback value.
 *
 * @template T
 * @param {string|null|undefined} raw
 * @param {T} fallback
 * @returns {T}
 */
function safeParseJson(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Saves (or replaces) a complete AnalysisContract for a run inside a single transaction,
 * including `analysis_results`, `gait_events`, `scores`, and `feedback`, and syncs the
 * run's cached `overall_score` and `status`.
 *
 * @param {import('../../../contracts/AnalysisContract').AnalysisContract} input
 * @returns {Promise<import('../../../contracts/AnalysisContract').AnalysisContract>}
 */
export async function saveAnalysis(input) {
  if (!input || !input.runId) {
    throw new Error('saveAnalysis requires an analysis object with runId');
  }

  const db = getDatabase();
  const analysis = createAnalysisResult({
    ...input,
    id: input.id || uuidv4(),
  });

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM analysis_results WHERE run_id = ?;', [analysis.runId]);
    await db.runAsync('DELETE FROM gait_events WHERE run_id = ?;', [analysis.runId]);
    await db.runAsync('DELETE FROM scores WHERE run_id = ?;', [analysis.runId]);
    await db.runAsync('DELETE FROM feedback WHERE run_id = ?;', [analysis.runId]);

    await db.runAsync(
      `INSERT INTO analysis_results (
        id, run_id, engine_version, analyzed_at, frame_count, stride_count,
        confidence, summary_json, metrics_json, joint_series_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        analysis.id,
        analysis.runId,
        analysis.engineVersion,
        analysis.analyzedAt,
        analysis.frameCount,
        analysis.strideCount,
        analysis.confidence,
        JSON.stringify(analysis.summary),
        JSON.stringify(analysis.metrics),
        JSON.stringify(analysis.jointSeries),
      ]
    );

    for (const event of analysis.events) {
      await db.runAsync(
        `INSERT INTO gait_events (
          id, run_id, type, side, frame_index, timestamp_ms, confidence, angles_snapshot_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          event.id || uuidv4(),
          analysis.runId,
          event.type,
          event.side,
          event.frameIndex,
          event.timestampMs,
          event.confidence,
          event.anglesSnapshot ? JSON.stringify(event.anglesSnapshot) : null,
        ]
      );
    }

    if (analysis.score) {
      await db.runAsync(
        `INSERT INTO scores (
          id, run_id, overall_score, band, categories_json, computed_at
        ) VALUES (?, ?, ?, ?, ?, ?);`,
        [
          analysis.score.id || uuidv4(),
          analysis.runId,
          analysis.score.overallScore,
          analysis.score.band,
          JSON.stringify(analysis.score.categories || []),
          analysis.score.computedAt || analysis.analyzedAt,
        ]
      );
    }

    for (const item of analysis.feedback) {
      await db.runAsync(
        `INSERT INTO feedback (
          id, run_id, metric_key, category, severity, title, explanation,
          cue, priority, drill_json, related_frame_indices_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          item.id || uuidv4(),
          analysis.runId,
          item.metricKey,
          item.category,
          item.severity,
          item.title,
          item.explanation,
          item.cue,
          item.priority,
          item.drill ? JSON.stringify(item.drill) : null,
          JSON.stringify(item.relatedFrameIndices || []),
        ]
      );
    }

    await db.runAsync(
      `UPDATE runs SET status = 'analyzed', overall_score = ?, updated_at = ? WHERE id = ?;`,
      [
        analysis.score ? analysis.score.overallScore : null,
        new Date().toISOString(),
        analysis.runId,
      ]
    );
  });

  return analysis;
}

/**
 * Loads the complete biomechanical analysis for a given run ID, including
 * gait events, scores, and coaching feedback.
 *
 * @param {string} runId
 * @returns {Promise<import('../../../contracts/AnalysisContract').AnalysisContract|null>}
 */
export async function getAnalysisByRunId(runId) {
  if (!runId) return null;
  const db = getDatabase();

  const row = await db.getFirstAsync(
    'SELECT * FROM analysis_results WHERE run_id = ?;',
    [runId]
  );
  if (!row) {
    return null;
  }

  const [eventRows, scoreRow, feedbackRows] = await Promise.all([
    db.getAllAsync(
      'SELECT * FROM gait_events WHERE run_id = ? ORDER BY frame_index ASC;',
      [runId]
    ),
    db.getFirstAsync('SELECT * FROM scores WHERE run_id = ?;', [runId]),
    db.getAllAsync(
      'SELECT * FROM feedback WHERE run_id = ? ORDER BY priority ASC;',
      [runId]
    ),
  ]);

  const events = eventRows.map((evt) => ({
    id: evt.id,
    runId: evt.run_id,
    type: evt.type,
    side: evt.side,
    frameIndex: Number(evt.frame_index),
    timestampMs: Number(evt.timestamp_ms),
    confidence: Number(evt.confidence),
    anglesSnapshot: evt.angles_snapshot_json
      ? safeParseJson(evt.angles_snapshot_json, undefined)
      : undefined,
  }));

  const score = scoreRow
    ? {
        id: scoreRow.id,
        runId: scoreRow.run_id,
        overallScore: Number(scoreRow.overall_score),
        band: scoreRow.band,
        categories: safeParseJson(scoreRow.categories_json, []),
        computedAt: scoreRow.computed_at,
      }
    : null;

  const feedback = feedbackRows.map((fb) => ({
    id: fb.id,
    runId: fb.run_id,
    metricKey: fb.metric_key,
    category: fb.category,
    severity: fb.severity,
    title: fb.title,
    explanation: fb.explanation,
    cue: fb.cue,
    priority: Number(fb.priority),
    drill: fb.drill_json ? safeParseJson(fb.drill_json, null) : null,
    relatedFrameIndices: safeParseJson(fb.related_frame_indices_json, []),
  }));

  return createAnalysisResult({
    id: row.id,
    runId: row.run_id,
    engineVersion: row.engine_version,
    analyzedAt: row.analyzed_at,
    frameCount: Number(row.frame_count),
    strideCount: Number(row.stride_count),
    confidence: Number(row.confidence),
    summary: safeParseJson(row.summary_json, undefined),
    metrics: safeParseJson(row.metrics_json, []),
    jointSeries: safeParseJson(row.joint_series_json, undefined),
    events,
    score,
    feedback,
  });
}

export const analysisRepository = {
  save: saveAnalysis,
  getByRunId: getAnalysisByRunId,
};
