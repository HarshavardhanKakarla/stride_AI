/**
 * @fileoverview Version-based SQLite schema migration runner for StrideAI.
 */

/**
 * @typedef {object} Migration
 * @property {number} version Monotonically increasing integer migration version
 * @property {string} name Descriptive migration identifier
 * @property {(db: import('expo-sqlite').SQLiteDatabase) => Promise<void>} up Migration upgrade handler
 */

/**
 * Ordered list of schema migrations.
 * @type {Migration[]}
 */
export const MIGRATIONS = [
  {
    version: 1,
    name: 'initial_schema',
    /**
     * Creates all core StrideAI tables and indexes.
     * @param {import('expo-sqlite').SQLiteDatabase} db
     */
    async up(db) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS runs (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          video_uri TEXT NOT NULL,
          thumbnail_uri TEXT,
          duration_ms INTEGER NOT NULL DEFAULT 0,
          fps REAL NOT NULL DEFAULT 60,
          width INTEGER NOT NULL DEFAULT 1080,
          height INTEGER NOT NULL DEFAULT 1920,
          camera_angle TEXT NOT NULL DEFAULT 'side',
          surface TEXT NOT NULL DEFAULT 'treadmill',
          status TEXT NOT NULL DEFAULT 'recorded',
          overall_score REAL,
          metadata_json TEXT NOT NULL DEFAULT '{}'
        );

        CREATE INDEX IF NOT EXISTS idx_runs_created_at ON runs(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_runs_status ON runs(status);

        CREATE TABLE IF NOT EXISTS landmark_frames (
          id TEXT PRIMARY KEY NOT NULL,
          run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
          frame_index INTEGER NOT NULL,
          timestamp_ms REAL NOT NULL,
          confidence REAL NOT NULL DEFAULT 0,
          landmarks_json TEXT NOT NULL
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_landmark_frames_run_frame
          ON landmark_frames(run_id, frame_index);
        CREATE INDEX IF NOT EXISTS idx_landmark_frames_run_ts
          ON landmark_frames(run_id, timestamp_ms);

        CREATE TABLE IF NOT EXISTS analysis_results (
          id TEXT PRIMARY KEY NOT NULL,
          run_id TEXT NOT NULL UNIQUE REFERENCES runs(id) ON DELETE CASCADE,
          engine_version TEXT NOT NULL,
          analyzed_at TEXT NOT NULL,
          frame_count INTEGER NOT NULL DEFAULT 0,
          stride_count INTEGER NOT NULL DEFAULT 0,
          confidence REAL NOT NULL DEFAULT 0,
          summary_json TEXT NOT NULL,
          metrics_json TEXT NOT NULL,
          joint_series_json TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_analysis_results_run_id
          ON analysis_results(run_id);

        CREATE TABLE IF NOT EXISTS gait_events (
          id TEXT PRIMARY KEY NOT NULL,
          run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
          type TEXT NOT NULL,
          side TEXT NOT NULL,
          frame_index INTEGER NOT NULL,
          timestamp_ms REAL NOT NULL,
          confidence REAL NOT NULL DEFAULT 0,
          angles_snapshot_json TEXT
        );

        CREATE INDEX IF NOT EXISTS idx_gait_events_run_id
          ON gait_events(run_id, frame_index);
        CREATE INDEX IF NOT EXISTS idx_gait_events_type
          ON gait_events(run_id, type);

        CREATE TABLE IF NOT EXISTS scores (
          id TEXT PRIMARY KEY NOT NULL,
          run_id TEXT NOT NULL UNIQUE REFERENCES runs(id) ON DELETE CASCADE,
          overall_score REAL NOT NULL,
          band TEXT NOT NULL,
          categories_json TEXT NOT NULL,
          computed_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_scores_run_id ON scores(run_id);

        CREATE TABLE IF NOT EXISTS feedback (
          id TEXT PRIMARY KEY NOT NULL,
          run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
          metric_key TEXT NOT NULL,
          category TEXT NOT NULL,
          severity TEXT NOT NULL,
          title TEXT NOT NULL,
          explanation TEXT NOT NULL,
          cue TEXT NOT NULL,
          priority INTEGER NOT NULL DEFAULT 5,
          drill_json TEXT,
          related_frame_indices_json TEXT NOT NULL DEFAULT '[]'
        );

        CREATE INDEX IF NOT EXISTS idx_feedback_run_priority
          ON feedback(run_id, priority);

        CREATE TABLE IF NOT EXISTS reports (
          id TEXT PRIMARY KEY NOT NULL,
          run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          format TEXT NOT NULL DEFAULT 'pdf',
          file_uri TEXT NOT NULL,
          file_size_bytes INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          includes_key_frames INTEGER NOT NULL DEFAULT 1,
          includes_drills INTEGER NOT NULL DEFAULT 1,
          summary_snapshot TEXT NOT NULL DEFAULT ''
        );

        CREATE INDEX IF NOT EXISTS idx_reports_run_id
          ON reports(run_id, created_at DESC);
      `);
    },
  },
];

/**
 * Ensures the `schema_migrations` tracking table exists and returns the highest applied version.
 *
 * @param {import('expo-sqlite').SQLiteDatabase} db
 * @returns {Promise<number>}
 */
export async function getCurrentSchemaVersion(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const row = await db.getFirstAsync(
    'SELECT COALESCE(MAX(version), 0) AS current_version FROM schema_migrations;'
  );
  return row ? Number(row.current_version) || 0 : 0;
}

/**
 * Runs all pending migrations sequentially inside transactions.
 *
 * @param {import('expo-sqlite').SQLiteDatabase} db
 * @param {Migration[]} [migrations=MIGRATIONS]
 * @returns {Promise<{ previousVersion: number, currentVersion: number, appliedCount: number }>}
 */
export async function runMigrations(db, migrations = MIGRATIONS) {
  if (!db) {
    throw new Error('runMigrations requires an open SQLiteDatabase instance');
  }

  const currentVersion = await getCurrentSchemaVersion(db);
  const pending = migrations
    .filter((m) => m.version > currentVersion)
    .sort((a, b) => a.version - b.version);

  let appliedCount = 0;
  let latestVersion = currentVersion;

  for (const migration of pending) {
    await db.withTransactionAsync(async () => {
      await migration.up(db);
      await db.runAsync(
        'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?);',
        [migration.version, migration.name, new Date().toISOString()]
      );
    });
    latestVersion = migration.version;
    appliedCount += 1;
  }

  return {
    previousVersion: currentVersion,
    currentVersion: latestVersion,
    appliedCount,
  };
}
