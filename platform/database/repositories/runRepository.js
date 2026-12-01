/**
 * @fileoverview Repository for CRUD operations on the `runs` table.
 */

import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../index';
import { createRunRecord } from '../../../contracts/RunContract';

/**
 * Maps a raw SQLite row from `runs` into a RunContract object.
 *
 * @param {Record<string, any>} row
 * @returns {import('../../../contracts/RunContract').RunContract}
 */
function mapRowToRun(row) {
  let metadata = {};
  if (row.metadata_json) {
    try {
      metadata = JSON.parse(row.metadata_json);
    } catch {
      metadata = {};
    }
  }

  return {
    id: row.id,
    title: row.title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    videoUri: row.video_uri,
    thumbnailUri: row.thumbnail_uri ?? null,
    durationMs: Number(row.duration_ms) || 0,
    fps: Number(row.fps) || 60,
    width: Number(row.width) || 1080,
    height: Number(row.height) || 1920,
    cameraAngle: row.camera_angle,
    surface: row.surface,
    status: row.status,
    overallScore: row.overall_score !== null && row.overall_score !== undefined ? Number(row.overall_score) : null,
    metadata,
  };
}

/**
 * Persists a new run record in SQLite.
 *
 * @param {Partial<import('../../../contracts/RunContract').RunContract> & { videoUri: string }} input
 * @returns {Promise<import('../../../contracts/RunContract').RunContract>}
 */
export async function createRun(input) {
  const db = getDatabase();
  const run = createRunRecord({
    ...input,
    id: input.id || uuidv4(),
  });

  await db.runAsync(
    `INSERT INTO runs (
      id, title, created_at, updated_at, video_uri, thumbnail_uri,
      duration_ms, fps, width, height, camera_angle, surface,
      status, overall_score, metadata_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      run.id,
      run.title,
      run.createdAt,
      run.updatedAt,
      run.videoUri,
      run.thumbnailUri,
      run.durationMs,
      run.fps,
      run.width,
      run.height,
      run.cameraAngle,
      run.surface,
      run.status,
      run.overallScore,
      JSON.stringify(run.metadata || {}),
    ]
  );

  return run;
}

/**
 * Retrieves a single run by its unique ID.
 *
 * @param {string} id
 * @returns {Promise<import('../../../contracts/RunContract').RunContract|null>}
 */
export async function getRunById(id) {
  if (!id) return null;
  const db = getDatabase();
  const row = await db.getFirstAsync('SELECT * FROM runs WHERE id = ?;', [id]);
  return row ? mapRowToRun(row) : null;
}

/**
 * Retrieves runs ordered from newest to oldest, with optional filtering and pagination.
 *
 * @param {object} [options]
 * @param {string} [options.status] Filter by RunStatus
 * @param {number} [options.limit=50] Max rows to return
 * @param {number} [options.offset=0] Row offset for pagination
 * @returns {Promise<import('../../../contracts/RunContract').RunContract[]>}
 */
export async function getAllRuns(options = {}) {
  const db = getDatabase();
  const { status, limit = 50, offset = 0 } = options;

  const params = [];
  let sql = 'SELECT * FROM runs';
  if (status) {
    sql += ' WHERE status = ?';
    params.push(status);
  }
  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?;';
  params.push(limit, offset);

  const rows = await db.getAllAsync(sql, params);
  return rows.map(mapRowToRun);
}

/**
 * Updates mutable fields on an existing run.
 *
 * @param {string} id
 * @param {Partial<import('../../../contracts/RunContract').RunContract>} updates
 * @returns {Promise<import('../../../contracts/RunContract').RunContract|null>}
 */
export async function updateRun(id, updates) {
  if (!id) {
    throw new Error('updateRun requires a run id');
  }

  const existing = await getRunById(id);
  if (!existing) {
    return null;
  }

  const merged = createRunRecord({
    ...existing,
    ...updates,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
    metadata:
      updates.metadata !== undefined
        ? { ...existing.metadata, ...updates.metadata }
        : existing.metadata,
  });

  const db = getDatabase();
  await db.runAsync(
    `UPDATE runs SET
      title = ?,
      updated_at = ?,
      video_uri = ?,
      thumbnail_uri = ?,
      duration_ms = ?,
      fps = ?,
      width = ?,
      height = ?,
      camera_angle = ?,
      surface = ?,
      status = ?,
      overall_score = ?,
      metadata_json = ?
    WHERE id = ?;`,
    [
      merged.title,
      merged.updatedAt,
      merged.videoUri,
      merged.thumbnailUri,
      merged.durationMs,
      merged.fps,
      merged.width,
      merged.height,
      merged.cameraAngle,
      merged.surface,
      merged.status,
      merged.overallScore,
      JSON.stringify(merged.metadata || {}),
      id,
    ]
  );

  return merged;
}

/**
 * Deletes a run and cascades deletion to frames, analysis, events, scores, feedback, and reports.
 *
 * @param {string} id
 * @returns {Promise<boolean>} True if a row was deleted
 */
export async function deleteRun(id) {
  if (!id) return false;
  const db = getDatabase();
  const result = await db.runAsync('DELETE FROM runs WHERE id = ?;', [id]);
  return (result?.changes ?? 0) > 0;
}

export const runRepository = {
  create: createRun,
  getById: getRunById,
  getAll: getAllRuns,
  update: updateRun,
  delete: deleteRun,
};
