/**
 * @fileoverview Local video file persistence for recorded and imported running clips.
 */

import * as FileSystem from 'expo-file-system';

const VIDEOS_SUBDIR = 'strideai/videos';

/**
 * Resolves the root videos directory URI with trailing slash.
 *
 * @returns {string}
 */
export function getVideosDirectoryUri() {
  if (FileSystem.Paths?.document?.uri) {
    const base = FileSystem.Paths.document.uri.replace(/\/+$/, '');
    return `${base}/${VIDEOS_SUBDIR}/`;
  }
  const base = (FileSystem.documentDirectory || 'file:///tmp/').replace(/\/+$/, '');
  return `${base}/${VIDEOS_SUBDIR}/`;
}

/**
 * Ensures the managed videos directory exists.
 *
 * @returns {Promise<string>} Directory URI
 */
export async function ensureVideosDirectory() {
  const dirUri = getVideosDirectoryUri();
  if (typeof FileSystem.Directory === 'function' && FileSystem.Paths?.document) {
    const dir = new FileSystem.Directory(FileSystem.Paths.document, 'strideai', 'videos');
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
 * Extracts a safe file extension from a URI, defaulting to `mp4`.
 *
 * @param {string} uri
 * @returns {string}
 */
function extractExtension(uri) {
  const clean = uri.split('?')[0];
  const match = clean.match(/\.([a-zA-Z0-9]{2,5})$/);
  return match ? match[1].toLowerCase() : 'mp4';
}

/**
 * Copies a temporary/captured video into StrideAI's managed persistent videos directory.
 *
 * @param {string} sourceUri Source temporary or media-library video URI
 * @param {string} runId Run UUID used to name the stored clip
 * @returns {Promise<{ uri: string, sizeBytes: number }>}
 */
export async function saveVideo(sourceUri, runId) {
  if (!sourceUri || !runId) {
    throw new Error('saveVideo requires both sourceUri and runId');
  }

  const dirUri = await ensureVideosDirectory();
  const ext = extractExtension(sourceUri);
  const targetUri = `${dirUri}${runId}.${ext}`;

  if (sourceUri === targetUri) {
    const sizeBytes = await getVideoSize(targetUri);
    return { uri: targetUri, sizeBytes };
  }

  if (typeof FileSystem.File === 'function') {
    const src = new FileSystem.File(sourceUri);
    const dst = new FileSystem.File(targetUri);
    if (dst.exists) {
      dst.delete();
    }
    src.copy(dst);
    const sizeBytes = typeof dst.size === 'number' ? dst.size : 0;
    return { uri: dst.uri || targetUri, sizeBytes };
  }

  if (typeof FileSystem.copyAsync === 'function') {
    await FileSystem.copyAsync({ from: sourceUri, to: targetUri });
    const sizeBytes = await getVideoSize(targetUri);
    return { uri: targetUri, sizeBytes };
  }

  throw new Error('No supported filesystem copy implementation available');
}

/**
 * Verifies whether a stored video exists and returns its URI and size metadata.
 *
 * @param {string} videoUri
 * @returns {Promise<{ exists: boolean, uri: string, sizeBytes: number, modificationTime: number|null }>}
 */
export async function loadVideoInfo(videoUri) {
  if (!videoUri) {
    return { exists: false, uri: '', sizeBytes: 0, modificationTime: null };
  }

  if (typeof FileSystem.File === 'function') {
    const file = new FileSystem.File(videoUri);
    if (!file.exists) {
      return { exists: false, uri: videoUri, sizeBytes: 0, modificationTime: null };
    }
    const info = typeof file.info === 'function' ? file.info() : null;
    return {
      exists: true,
      uri: file.uri || videoUri,
      sizeBytes: Number(info?.size ?? file.size ?? 0),
      modificationTime: info?.modificationTime ?? file.modificationTime ?? null,
    };
  }

  if (typeof FileSystem.getInfoAsync === 'function') {
    const info = await FileSystem.getInfoAsync(videoUri);
    return {
      exists: Boolean(info?.exists),
      uri: videoUri,
      sizeBytes: Number(info?.size ?? 0),
      modificationTime: info?.modificationTime ?? null,
    };
  }

  return { exists: false, uri: videoUri, sizeBytes: 0, modificationTime: null };
}

/**
 * Returns the size in bytes of a video file (0 if missing).
 *
 * @param {string} videoUri
 * @returns {Promise<number>}
 */
export async function getVideoSize(videoUri) {
  const info = await loadVideoInfo(videoUri);
  return info.sizeBytes;
}

/**
 * Deletes a video file if it exists.
 *
 * @param {string} videoUri
 * @returns {Promise<boolean>} True if a file existed and was deleted
 */
export async function deleteVideo(videoUri) {
  if (!videoUri) return false;

  if (typeof FileSystem.File === 'function') {
    const file = new FileSystem.File(videoUri);
    if (!file.exists) return false;
    file.delete();
    return true;
  }

  if (typeof FileSystem.getInfoAsync === 'function' && typeof FileSystem.deleteAsync === 'function') {
    const info = await FileSystem.getInfoAsync(videoUri);
    if (!info.exists) return false;
    await FileSystem.deleteAsync(videoUri, { idempotent: true });
    return true;
  }

  return false;
}

/**
 * Lists all video file URIs inside the managed videos directory.
 *
 * @returns {Promise<string[]>}
 */
export async function listStoredVideos() {
  const dirUri = await ensureVideosDirectory();

  if (typeof FileSystem.Directory === 'function' && FileSystem.Paths?.document) {
    const dir = new FileSystem.Directory(FileSystem.Paths.document, 'strideai', 'videos');
    if (!dir.exists) return [];
    return dir
      .list()
      .filter((entry) => entry instanceof FileSystem.File)
      .map((entry) => entry.uri);
  }

  if (typeof FileSystem.readDirectoryAsync === 'function') {
    const names = await FileSystem.readDirectoryAsync(dirUri);
    return names.map((name) => `${dirUri}${name}`);
  }

  return [];
}

export const videoStorage = {
  getDirectoryUri: getVideosDirectoryUri,
  ensureDirectory: ensureVideosDirectory,
  save: saveVideo,
  load: loadVideoInfo,
  delete: deleteVideo,
  getSize: getVideoSize,
  list: listStoredVideos,
};
