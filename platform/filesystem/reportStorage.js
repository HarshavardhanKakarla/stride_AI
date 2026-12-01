/**
 * @fileoverview Persistent storage management for exported PDF and JSON biomechanical reports.
 */

import * as FileSystem from 'expo-file-system';

const REPORTS_SUBDIR = 'strideai/reports';

/**
 * Resolves the managed reports directory URI.
 *
 * @returns {string}
 */
export function getReportsDirectoryUri() {
  if (FileSystem.Paths?.document?.uri) {
    const base = FileSystem.Paths.document.uri.replace(/\/+$/, '');
    return `${base}/${REPORTS_SUBDIR}/`;
  }
  const base = (FileSystem.documentDirectory || 'file:///tmp/').replace(/\/+$/, '');
  return `${base}/${REPORTS_SUBDIR}/`;
}

/**
 * Ensures the reports storage directory exists.
 *
 * @returns {Promise<string>}
 */
export async function ensureReportsDirectory() {
  const dirUri = getReportsDirectoryUri();

  if (typeof FileSystem.Directory === 'function' && FileSystem.Paths?.document) {
    const dir = new FileSystem.Directory(FileSystem.Paths.document, 'strideai', 'reports');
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
 * Moves or copies a generated PDF/JSON report into the persistent reports directory.
 *
 * @param {string} sourceUri Temporary URI produced by `expo-print` or serializer
 * @param {string} reportId Report UUID
 * @param {'pdf'|'json'} [format='pdf']
 * @returns {Promise<{ uri: string, sizeBytes: number }>}
 */
export async function saveReportFile(sourceUri, reportId, format = 'pdf') {
  if (!sourceUri || !reportId) {
    throw new Error('saveReportFile requires sourceUri and reportId');
  }

  const dirUri = await ensureReportsDirectory();
  const safeExt = format === 'json' ? 'json' : 'pdf';
  const targetUri = `${dirUri}report_${reportId}.${safeExt}`;

  if (typeof FileSystem.File === 'function') {
    const src = new FileSystem.File(sourceUri);
    const dst = new FileSystem.File(targetUri);
    if (dst.exists) dst.delete();
    src.copy(dst);
    const info = typeof dst.info === 'function' ? dst.info() : null;
    return {
      uri: dst.uri || targetUri,
      sizeBytes: Number(info?.size ?? dst.size ?? 0),
    };
  }

  if (typeof FileSystem.copyAsync === 'function') {
    await FileSystem.copyAsync({ from: sourceUri, to: targetUri });
    const info =
      typeof FileSystem.getInfoAsync === 'function'
        ? await FileSystem.getInfoAsync(targetUri)
        : { size: 0 };
    return {
      uri: targetUri,
      sizeBytes: Number(info?.size ?? 0),
    };
  }

  throw new Error('No supported filesystem copy implementation available');
}

/**
 * Reads report file metadata and (for JSON reports) optional UTF-8 contents.
 *
 * @param {string} fileUri
 * @returns {Promise<{ exists: boolean, uri: string, sizeBytes: number, modificationTime: number|null }>}
 */
export async function loadReportInfo(fileUri) {
  if (!fileUri) {
    return { exists: false, uri: '', sizeBytes: 0, modificationTime: null };
  }

  if (typeof FileSystem.File === 'function') {
    const file = new FileSystem.File(fileUri);
    if (!file.exists) {
      return { exists: false, uri: fileUri, sizeBytes: 0, modificationTime: null };
    }
    const info = typeof file.info === 'function' ? file.info() : null;
    return {
      exists: true,
      uri: file.uri || fileUri,
      sizeBytes: Number(info?.size ?? file.size ?? 0),
      modificationTime: info?.modificationTime ?? file.modificationTime ?? null,
    };
  }

  if (typeof FileSystem.getInfoAsync === 'function') {
    const info = await FileSystem.getInfoAsync(fileUri);
    return {
      exists: Boolean(info?.exists),
      uri: fileUri,
      sizeBytes: Number(info?.size ?? 0),
      modificationTime: info?.modificationTime ?? null,
    };
  }

  return { exists: false, uri: fileUri, sizeBytes: 0, modificationTime: null };
}

/**
 * Deletes a stored report file.
 *
 * @param {string} fileUri
 * @returns {Promise<boolean>}
 */
export async function deleteReportFile(fileUri) {
  if (!fileUri) return false;

  if (typeof FileSystem.File === 'function') {
    const file = new FileSystem.File(fileUri);
    if (!file.exists) return false;
    file.delete();
    return true;
  }

  if (typeof FileSystem.getInfoAsync === 'function' && typeof FileSystem.deleteAsync === 'function') {
    const info = await FileSystem.getInfoAsync(fileUri);
    if (!info.exists) return false;
    await FileSystem.deleteAsync(fileUri, { idempotent: true });
    return true;
  }

  return false;
}

/**
 * Lists all stored report file URIs.
 *
 * @returns {Promise<string[]>}
 */
export async function listReportFiles() {
  const dirUri = await ensureReportsDirectory();

  if (typeof FileSystem.Directory === 'function' && FileSystem.Paths?.document) {
    const dir = new FileSystem.Directory(FileSystem.Paths.document, 'strideai', 'reports');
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

export const reportStorage = {
  getDirectoryUri: getReportsDirectoryUri,
  ensureDirectory: ensureReportsDirectory,
  save: saveReportFile,
  load: loadReportInfo,
  delete: deleteReportFile,
  list: listReportFiles,
};
