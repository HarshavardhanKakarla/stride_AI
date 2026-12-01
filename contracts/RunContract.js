/**
 * @fileoverview Canonical Run domain contract and validation helpers.
 */

/**
 * Camera recording angle relative to the runner.
 * @readonly
 * @enum {string}
 */
export const CameraAngle = Object.freeze({
  SIDE: 'side',
  REAR: 'rear',
  FRONT: 'front',
  OBLIQUE: 'oblique',
});

/**
 * Processing lifecycle state of a recorded run.
 * @readonly
 * @enum {string}
 */
export const RunStatus = Object.freeze({
  RECORDED: 'recorded',
  PROCESSING: 'processing',
  ANALYZED: 'analyzed',
  FAILED: 'failed',
});

/**
 * Running surface environment.
 * @readonly
 * @enum {string}
 */
export const RunSurface = Object.freeze({
  TREADMILL: 'treadmill',
  TRACK: 'track',
  ROAD: 'road',
  TRAIL: 'trail',
});

/**
 * @typedef {object} RunMetadata
 * @property {string} [shoeModel]
 * @property {number} [paceMinPerKm]
 * @property {number} [speedKmh]
 * @property {number} [inclinePercent]
 * @property {number} [runnerHeightCm]
 * @property {number} [runnerWeightKg]
 * @property {string} [notes]
 * @property {string[]} [tags]
 */

/**
 * @typedef {object} RunContract
 * @property {string} id Unique UUID for the run
 * @property {string} title Human-readable run title
 * @property {string} createdAt ISO 8601 creation timestamp
 * @property {string} updatedAt ISO 8601 last update timestamp
 * @property {string} videoUri Local filesystem URI to recorded or imported video
 * @property {string|null} thumbnailUri Local URI to preview thumbnail image
 * @property {number} durationMs Video duration in milliseconds
 * @property {number} fps Capture or target analysis frame rate
 * @property {number} width Video width in pixels
 * @property {number} height Video height in pixels
 * @property {CameraAngle} cameraAngle Camera perspective used during capture
 * @property {RunSurface} surface Running surface type
 * @property {RunStatus} status Current processing lifecycle status
 * @property {number|null} overallScore Cached composite form score (0-100)
 * @property {RunMetadata} metadata Supplemental runner and session metadata
 */

/**
 * Creates a normalized RunContract object with safe defaults.
 *
 * @param {Partial<RunContract> & { id: string, videoUri: string }} input
 * @returns {RunContract}
 */
export function createRunRecord(input) {
  if (!input || !input.id || !input.videoUri) {
    throw new Error('createRunRecord requires both id and videoUri');
  }

  const now = new Date().toISOString();
  return {
    id: input.id,
    title: input.title || 'Untitled Run',
    createdAt: input.createdAt || now,
    updatedAt: input.updatedAt || now,
    videoUri: input.videoUri,
    thumbnailUri: input.thumbnailUri ?? null,
    durationMs: Number.isFinite(input.durationMs) ? input.durationMs : 0,
    fps: Number.isFinite(input.fps) && input.fps > 0 ? input.fps : 60,
    width: Number.isFinite(input.width) ? input.width : 1080,
    height: Number.isFinite(input.height) ? input.height : 1920,
    cameraAngle: Object.values(CameraAngle).includes(input.cameraAngle)
      ? input.cameraAngle
      : CameraAngle.SIDE,
    surface: Object.values(RunSurface).includes(input.surface)
      ? input.surface
      : RunSurface.TREADMILL,
    status: Object.values(RunStatus).includes(input.status)
      ? input.status
      : RunStatus.RECORDED,
    overallScore:
      typeof input.overallScore === 'number' && Number.isFinite(input.overallScore)
        ? Math.max(0, Math.min(100, input.overallScore))
        : null,
    metadata: input.metadata && typeof input.metadata === 'object' ? { ...input.metadata } : {},
  };
}
