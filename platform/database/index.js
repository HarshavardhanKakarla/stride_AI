/**
 * @fileoverview SQLite database singleton, schema initialization, and lifecycle management.
 */

import * as SQLite from 'expo-sqlite';
import { runMigrations } from './migrations';

const DATABASE_NAME = 'strideai.db';

/** @type {import('expo-sqlite').SQLiteDatabase|null} */
let dbInstance = null;

/** @type {Promise<import('expo-sqlite').SQLiteDatabase>|null} */
let initPromise = null;

/**
 * Opens (or returns the existing) SQLite database singleton, configures PRAGMAs,
 * creates core schema tables/indexes, and applies pending migrations.
 *
 * @param {string} [dbName=DATABASE_NAME]
 * @returns {Promise<import('expo-sqlite').SQLiteDatabase>}
 */
export async function initDatabase(dbName = DATABASE_NAME) {
  if (dbInstance) {
    return dbInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      const db = await SQLite.openDatabaseAsync(dbName);
      await db.execAsync('PRAGMA journal_mode = WAL;');
      await db.execAsync('PRAGMA foreign_keys = ON;');
      await runMigrations(db);
      dbInstance = db;
      return db;
    } catch (error) {
      initPromise = null;
      throw new Error(
        `Failed to initialize StrideAI database: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  })();

  return initPromise;
}

/**
 * Returns the initialized SQLite database singleton.
 * Throws if `initDatabase()` has not completed yet.
 *
 * @returns {import('expo-sqlite').SQLiteDatabase}
 */
export function getDatabase() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return dbInstance;
}

/**
 * Closes the active database singleton and clears cached references.
 * Useful during teardown or test cleanup.
 *
 * @returns {Promise<void>}
 */
export async function closeDatabase() {
  if (dbInstance) {
    await dbInstance.closeAsync();
    dbInstance = null;
    initPromise = null;
  }
}

export { runMigrations, getCurrentSchemaVersion, MIGRATIONS } from './migrations';
export * from './repositories/runRepository';
export * from './repositories/analysisRepository';
export * from './repositories/landmarkRepository';
export * from './repositories/reportRepository';
