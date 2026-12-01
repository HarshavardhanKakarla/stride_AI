/**
 * @fileoverview Storage helpers for extracted pose/keyframe image snapshots per run.
 */

import * as FileSystem from 'expo-file-system';

const FRAMES_SUBDIR = 'strideai/frames';

/**
 * Computes the directory URI for a run's extracted frame images.
 *
 * @param {string} runId
 * @returns {string}
 */
export function getRunFramesDirectoryUri(runId) {
  if (!runId) {
    throw new Error('getRunFramesDirectoryUri requires runId');
  }
  if (FileSystem.Paths?.cache?.uri) {
    const base = FileSystem.Paths.cache.uri.replace(/\/+$/, '');
    return `${base}/${FRAMES_SUBDIR}/${runId}/`;
  }
  const base = (FileSystem.cacheDirectory || FileSystem.documentDirectory || 'file:///tmp/').replace(/\/+$/, '');
  return `${base}/${FRAMES_SUBDIR}/${runId}/`;
}

/**
 * Ensures the frame cache directory for a run exists.
 *
 * @param {string} runId
 * @returns {Promise<string>}
 */
export async function ensureRunFramesDirectory(runId) {
  const dirUri = getRunFramesDirectoryUri(runId);

  if (typeof FileSystem.Directory === 'function' && FileSystem.Paths?.cache) {
    const dir = new FileSystem.Directory(FileSystem.Paths.cache, 'strideai', 'frames', runId);
    if (!dir.exists) {
      dir.create({ intermediates: true, idempotent: true });
    }
    return dir.uri.endsWith('/') ? dir.uri : `${dir.uri}/`;
  }

  if (typeof FileSystem.getInfoAsync === 'function' && typeof FileSystem.makeDirectoryAsync === 'function') {
    const info = await FileSystem.getInfoAsync(dirUri);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(dirUri, { intermediates: true });
    }
  }
  return dirUri;
}

/**
 * Saves an extracted frame image (from a source URI or base64 payload) into the run's frame folder.
 *
 * @param {string} runId
 * @param {number} frameIndex
 * @param {{ sourceUri?: string, base64?: string, ext?: string }} payload
 * @returns {Promise<string>} Saved frame file URI
 */
export async function saveFrame(runId, frameIndex, payload) {
  if (!runId || !Number.isFinite(frameIndex) || !payload) {
    throw new Error('saveFrame requires runId, frameIndex, and payload');
  }

  const dirUri = await ensureRunFramesDirectory(runId);
  const ext = (payload.ext || 'jpg').replace(/^\./, '');
  const padded = String(Math.max(0, Math.floor(frameIndex))).padStart(6, '0');
  const targetUri = `${dirUri}frame_${padded}.${ext}`;

  if (payload.sourceUri) {
    if (typeof FileSystem.File === 'function') {
      const src = new FileSystem.File(payload.sourceUri);
      const dst = new FileSystem.File(targetUri);
      if (dst.exists) dst.delete();
      src.copy(dst);
      return dst.uri || targetUri;
    }
    if (typeof FileSystem.copyAsync === 'function') {
      await FileSystem.copyAsync({ from: payload.sourceUri, to: targetUri });
      return targetUri;
    }
  }

  if (payload.base64) {
    if (typeof FileSystem.File === 'function') {
      const dst = new FileSystem.File(targetUri);
      dst.create({ intermediates: true, overwrite: true });
      dst.write(payload.base64, { encoding: 'base64' });
      return dst.uri || targetUri;
    }
    if (typeof FileSystem.writeAsStringAsync === 'function') {
      await FileSystem.writeAsStringAsync(targetUri, payload.base64, {
        encoding: FileSystem.EncodingType?.Base64 || 'base64',
      });
      return targetUri;
    }
  }

  throw new Error('saveFrame requires either sourceUri or base64');
}

/**
 * Loads a stored frame image as a base64 string (useful for embedding in PDF HTML).
 *
 * @param {string} frameUri
 * @returns {Promise<string|null>}
 */
export async function loadFrameBase64(frameUri) {
  if (!frameUri) return null;

  if (typeof FileSystem.File === 'function') {
    const file = new FileSystem.File(frameUri);
    if (!file.exists) return null;
    return file.base64();
  }

  if (typeof FileSystem.getInfoAsync === 'function' && typeof FileSystem.readAsStringAsync === 'function') {
    const info = await FileSystem.getInfoAsync(frameUri);
    if (!info.exists) return null;
    return FileSystem.readAsStringAsync(frameUri, {
      encoding: FileSystem.EncodingType?.Base64 || 'base64',
    });
  }

  return null;
}

/**
 * Lists all saved frame URIs for a given run, sorted by filename.
 *
 * @param {string} runId
 * @returns {Promise<string[]>}
 */
export async function listFrames(runId) {
  if (!runId) return [];
  const dirUri = getRunFramesDirectoryUri(runId);

  if (typeof FileSystem.Directory === 'function' && FileSystem.Paths?.cache) {
    const dir = new FileSystem.Directory(FileSystem.Paths.cache, 'strideai', 'frames', runId);
    if (!dir.exists) return [];
    return dir
      .list()
      .filter((entry) => entry instanceof FileSystem.File)
      .map((entry) => entry.uri)
      .sort();
  }

  if (typeof FileSystem.getInfoAsync === 'function' && typeof FileSystem.readDirectoryAsync === 'function') {
    const info = await FileSystem.getInfoAsync(dirUri);
    if (!info.exists) return [];
    const names = await FileSystem.readDirectoryAsync(dirUri);
    return names.sort().map((name) => `${dirUri}${name}`);
  }

  return [];
}

/**
 * Deletes a single frame or all cached frames for a run.
 *
 * @param {string} runId
 * @param {string} [frameUri] Optional specific frame URI; omits to clear entire run frame folder
 * @returns {Promise<boolean>}
 */
export async function deleteFrames(runId, frameUri) {
  if (frameUri) {
    if (typeof FileSystem.File === 'function') {
      const file = new FileSystem.File(frameUri);
      if (!file.exists) return false;
      file.delete();
      return true;
    }
    if (typeof FileSystem.deleteAsync === 'function') {
      await FileSystem.deleteAsync(frameUri, { idempotent: true });
      return true;
    }
    return false;
  }

  if (!runId) return false;
  const dirUri = getRunFramesDirectoryUri(runId);

  if (typeof FileSystem.Directory === 'function' && FileSystem.Paths?.cache) {
    const dir = new FileSystem.Directory(FileSystem.Paths.cache, 'strideai', 'frames', runId);
    if (!dir.exists) return false;
    dir.delete();
    return true;
  }

  if (typeof FileSystem.getInfoAsync === 'function' && typeof FileSystem.deleteAsync === 'function') {
    const info = await FileSystem.getInfoAsync(dirUri);
    if (!info.exists) return false;
    await FileSystem.deleteAsync(dirUri, { idempotent: true });
    return true;
  }

  return false;
}

export const frameStorage = {
  getDirectoryUri: getRunFramesDirectoryUri,
  ensureDirectory: ensureRunFramesDirectory,
  save: saveFrame,
  loadBase64: loadFrameBase64,
  listFrames,
  delete: deleteFrames,
};
