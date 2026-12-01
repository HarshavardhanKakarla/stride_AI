/**
 * @fileoverview Storage usage inspection and orphan/old-file cleanup utilities.
 */

import * as FileSystem from 'expo-file-system';
import { videoStorage } from './videoStorage';
import { frameStorage } from './frameStorage';
import { reportStorage } from './reportStorage';

const DEFAULT_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * @typedef {object} StorageUsageBreakdown
 * @property {number} videosBytes Total bytes consumed by stored videos
 * @property {number} framesBytes Total bytes consumed by cached frame snapshots
 * @property {number} reportsBytes Total bytes consumed by exported reports
 * @property {number} totalBytes Sum of all managed StrideAI storage
 * @property {number} videoCount Number of stored video files
 * @property {number} reportCount Number of stored report files
 */

/**
 * Recursively sums file sizes under an expo-file-system directory URI.
 *
 * @param {string} dirUri
 * @returns {Promise<number>}
 */
async function measureDirectoryBytes(dirUri) {
  if (!dirUri) return 0;

  if (typeof FileSystem.Directory === 'function') {
    const dir = new FileSystem.Directory(dirUri);
    if (!dir.exists) return 0;
    let total = 0;
    for (const entry of dir.list()) {
      if (entry instanceof FileSystem.Directory) {
        total += await measureDirectoryBytes(entry.uri);
      } else if (entry instanceof FileSystem.File) {
        total += Number(entry.size ?? 0);
      }
    }
    return total;
  }

  if (
    typeof FileSystem.getInfoAsync === 'function' &&
    typeof FileSystem.readDirectoryAsync === 'function'
  ) {
    const info = await FileSystem.getInfoAsync(dirUri);
    if (!info.exists) return 0;
    const entries = await FileSystem.readDirectoryAsync(dirUri);
    let total = 0;
    const normalized = dirUri.endsWith('/') ? dirUri : `${dirUri}/`;
    for (const name of entries) {
      const childUri = `${normalized}${name}`;
      const childInfo = await FileSystem.getInfoAsync(childUri);
      if (childInfo.isDirectory) {
        total += await measureDirectoryBytes(`${childUri}/`);
      } else {
        total += Number(childInfo.size ?? 0);
      }
    }
    return total;
  }

  return 0;
}

/**
 * Computes storage usage across videos, cached frames, and generated reports.
 *
 * @returns {Promise<StorageUsageBreakdown>}
 */
export async function getStorageUsage() {
  const [videoUris, reportUris] = await Promise.all([
    videoStorage.list(),
    reportStorage.list(),
  ]);

  const videosBytes = await measureDirectoryBytes(videoStorage.getDirectoryUri());
  const reportsBytes = await measureDirectoryBytes(reportStorage.getDirectoryUri());

  let framesRootUri = '';
  if (FileSystem.Paths?.cache?.uri) {
    framesRootUri = `${FileSystem.Paths.cache.uri.replace(/\/+$/, '')}/strideai/frames/`;
  } else {
    const base = (FileSystem.cacheDirectory || FileSystem.documentDirectory || 'file:///tmp/').replace(/\/+$/, '');
    framesRootUri = `${base}/strideai/frames/`;
  }
  const framesBytes = await measureDirectoryBytes(framesRootUri);

  return {
    videosBytes,
    framesBytes,
    reportsBytes,
    totalBytes: videosBytes + framesBytes + reportsBytes,
    videoCount: videoUris.length,
    reportCount: reportUris.length,
  };
}

/**
 * Removes cached frame folders and old temporary/orphaned files exceeding `maxAgeMs`.
 *
 * @param {object} [options]
 * @param {number} [options.maxAgeMs=DEFAULT_MAX_AGE_MS] Age threshold in ms for pruning files
 * @param {Set<string>} [options.activeRunIds] Optional active run IDs whose videos/frames are preserved
 * @param {boolean} [options.clearFrameCache=true] Whether to clear all cached extracted frames
 * @returns {Promise<{ deletedFiles: number, freedBytes: number }>}
 */
export async function cleanupOldFiles(options = {}) {
  const {
    maxAgeMs = DEFAULT_MAX_AGE_MS,
    activeRunIds,
    clearFrameCache = true,
  } = options;

  const cutoffMs = Date.now() - maxAgeMs;
  let deletedFiles = 0;
  let freedBytes = 0;

  if (clearFrameCache) {
    let framesRootUri = '';
    if (FileSystem.Paths?.cache?.uri) {
      framesRootUri = `${FileSystem.Paths.cache.uri.replace(/\/+$/, '')}/strideai/frames/`;
    } else {
      const base = (FileSystem.cacheDirectory || FileSystem.documentDirectory || 'file:///tmp/').replace(/\/+$/, '');
      framesRootUri = `${base}/strideai/frames/`;
    }

    if (typeof FileSystem.Directory === 'function') {
      const framesDir = new FileSystem.Directory(framesRootUri);
      if (framesDir.exists) {
        for (const entry of framesDir.list()) {
          if (entry instanceof FileSystem.Directory) {
            const folderName = entry.uri.replace(/\/+$/, '').split('/').pop();
            if (!activeRunIds || !activeRunIds.has(folderName)) {
              const bytes = await measureDirectoryBytes(entry.uri);
              entry.delete();
              freedBytes += bytes;
              deletedFiles += 1;
            }
          }
        }
      }
    } else if (
      typeof FileSystem.getInfoAsync === 'function' &&
      typeof FileSystem.readDirectoryAsync === 'function'
    ) {
      const rootInfo = await FileSystem.getInfoAsync(framesRootUri);
      if (rootInfo.exists) {
        const subdirs = await FileSystem.readDirectoryAsync(framesRootUri);
        for (const runFolder of subdirs) {
          if (!activeRunIds || !activeRunIds.has(runFolder)) {
            const bytes = await measureDirectoryBytes(`${framesRootUri}${runFolder}/`);
            await frameStorage.delete(runFolder);
            freedBytes += bytes;
            deletedFiles += 1;
          }
        }
      }
    }
  }

  const videoUris = await videoStorage.list();
  for (const uri of videoUris) {
    const info = await videoStorage.load(uri);
    const modMs = info.modificationTime
      ? info.modificationTime > 1e12
        ? info.modificationTime
        : info.modificationTime * 1000
      : null;

    const filename = uri.split('/').pop() || '';
    const runId = filename.replace(/\.[^.]+$/, '');
    const isOrphaned = activeRunIds ? !activeRunIds.has(runId) : false;
    const isExpired = modMs !== null && modMs < cutoffMs;

    if (isOrphaned || isExpired) {
      const deleted = await videoStorage.delete(uri);
      if (deleted) {
        deletedFiles += 1;
        freedBytes += info.sizeBytes;
      }
    }
  }

  return { deletedFiles, freedBytes };
}

export const cleanupService = {
  cleanupOldFiles,
  getStorageUsage,
};
