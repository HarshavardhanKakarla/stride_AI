/**
 * @fileoverview Repository for high-throughput persistence and querying of pose landmark frames.
 */

import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../index';

/**
 * Maps a `landmark_frames` SQLite row to a LandmarkFrameContract.
 *
 * @param {Record<string, any>} row
 * @returns {import('../../../contracts/LandmarkContract').LandmarkFrameContract}
 */
function mapRowToFrame(row) {
  let landmarks = [];
  if (row.landmarks_json) {
    try {
      landmarks = JSON.parse(row.landmarks_json);
    } catch {
      landmarks = [];
    }
  }

  return {
    id: row.id,
    runId: row.run_id,
    frameIndex: Number(row.frame_index),
    timestampMs: Number(row.timestamp_ms),
    confidence: Number(row.confidence),
    landmarks,
  };
}

/**
 * Inserts a batch of pose landmark frames for a run inside a single SQLite transaction.
 * Replaces existing frames matching the same `(run_id, frame_index)` if present.
 *
 * @param {string} runId
 * @param {Array<Omit<import('../../../contracts/LandmarkContract').LandmarkFrameContract, 'runId'>>} frames
 * @returns {Promise<number>} Number of inserted frames
 */
export async function bulkInsertLandmarks(runId, frames) {
  if (!runId) {
    throw new Error('bulkInsertLandmarks requires a runId');
  }
  if (!Array.isArray(frames) || frames.length === 0) {
    return 0;
  }

  const db = getDatabase();
  await db.withTransactionAsync(async () => {
    for (const frame of frames) {
      await db.runAsync(
        `INSERT OR REPLACE INTO landmark_frames (
          id, run_id, frame_index, timestamp_ms, confidence, landmarks_json
        ) VALUES (?, ?, ?, ?, ?, ?);`,
        [
          frame.id || uuidv4(),
          runId,
          frame.frameIndex,
          frame.timestampMs,
          frame.confidence ?? 0,
          JSON.stringify(frame.landmarks || []),
        ]
      );
    }
  });

  return frames.length;
}

/**
 * Retrieves all landmark frames for a run ordered by `frame_index`.
 *
 * @param {string} runId
 * @returns {Promise<import('../../../contracts/LandmarkContract').LandmarkFrameContract[]>}
 */
export async function getLandmarksByRunId(runId) {
  if (!runId) return [];
  const db = getDatabase();
  const rows = await db.getAllAsync(
    'SELECT * FROM landmark_frames WHERE run_id = ? ORDER BY frame_index ASC;',
    [runId]
  );
  return rows.map(mapRowToFrame);
}

/**
 * Retrieves a slice of landmark frames within an inclusive frame index range.
 *
 * @param {string} runId
 * @param {number} startFrame
 * @param {number} endFrame
 * @returns {Promise<import('../../../contracts/LandmarkContract').LandmarkFrameContract[]>}
 */
export async function getLandmarkFrameRange(runId, startFrame, endFrame) {
  if (!runId) return [];
  const db = getDatabase();
  const rows = await db.getAllAsync(
    `SELECT * FROM landmark_frames
     WHERE run_id = ? AND frame_index >= ? AND frame_index <= ?
     ORDER BY frame_index ASC;`,
    [runId, startFrame, endFrame]
  );
  return rows.map(mapRowToFrame);
}

export const landmarkRepository = {
  bulkInsert: bulkInsertLandmarks,
  getByRunId: getLandmarksByRunId,
  getFrameRange: getLandmarkFrameRange,
};
