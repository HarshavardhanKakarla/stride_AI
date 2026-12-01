/**
 * @fileoverview Unified camera, microphone, and media library permission manager.
 */

import { Linking } from 'react-native';
import { Camera } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';

/**
 * Normalized permission status values.
 * @readonly
 * @enum {string}
 */
export const PermissionStatus = Object.freeze({
  GRANTED: 'granted',
  DENIED: 'denied',
  UNDETERMINED: 'undetermined',
});

/**
 * @typedef {object} PermissionResult
 * @property {PermissionStatus} status Normalized status
 * @property {boolean} granted True when permission is granted
 * @property {boolean} canAskAgain Whether OS prompt can still be presented
 */

/**
 * Normalizes Expo permission response objects into PermissionResult.
 *
 * @param {{ status?: string, granted?: boolean, canAskAgain?: boolean }|null|undefined} response
 * @returns {PermissionResult}
 */
function normalizePermissionResponse(response) {
  if (!response) {
    return {
      status: PermissionStatus.UNDETERMINED,
      granted: false,
      canAskAgain: true,
    };
  }

  const granted = Boolean(response.granted || response.status === 'granted');
  let status = PermissionStatus.UNDETERMINED;
  if (granted) {
    status = PermissionStatus.GRANTED;
  } else if (response.status === 'denied') {
    status = PermissionStatus.DENIED;
  }

  return {
    status,
    granted,
    canAskAgain: response.canAskAgain ?? true,
  };
}

/**
 * Checks current camera permission without prompting.
 *
 * @returns {Promise<PermissionResult>}
 */
export async function getCameraPermission() {
  try {
    const res = await Camera.getCameraPermissionsAsync();
    return normalizePermissionResponse(res);
  } catch {
    return normalizePermissionResponse(null);
  }
}

/**
 * Requests camera permission from the user.
 *
 * @returns {Promise<PermissionResult>}
 */
export async function requestCameraPermission() {
  try {
    const res = await Camera.requestCameraPermissionsAsync();
    return normalizePermissionResponse(res);
  } catch {
    return { status: PermissionStatus.DENIED, granted: false, canAskAgain: false };
  }
}

/**
 * Checks current microphone permission without prompting.
 *
 * @returns {Promise<PermissionResult>}
 */
export async function getMicrophonePermission() {
  try {
    const res = await Camera.getMicrophonePermissionsAsync();
    return normalizePermissionResponse(res);
  } catch {
    return normalizePermissionResponse(null);
  }
}

/**
 * Requests microphone permission from the user.
 *
 * @returns {Promise<PermissionResult>}
 */
export async function requestMicrophonePermission() {
  try {
    const res = await Camera.requestMicrophonePermissionsAsync();
    return normalizePermissionResponse(res);
  } catch {
    return { status: PermissionStatus.DENIED, granted: false, canAskAgain: false };
  }
}

/**
 * Checks current media library permission without prompting.
 *
 * @returns {Promise<PermissionResult>}
 */
export async function getMediaLibraryPermission() {
  try {
    const res = await MediaLibrary.getPermissionsAsync();
    return normalizePermissionResponse(res);
  } catch {
    return normalizePermissionResponse(null);
  }
}

/**
 * Requests media library read/write permission from the user.
 *
 * @returns {Promise<PermissionResult>}
 */
export async function requestMediaLibraryPermission() {
  try {
    const res = await MediaLibrary.requestPermissionsAsync();
    return normalizePermissionResponse(res);
  } catch {
    return { status: PermissionStatus.DENIED, granted: false, canAskAgain: false };
  }
}

/**
 * Checks all capture-related permissions (camera, microphone, media library).
 *
 * @returns {Promise<{ camera: PermissionResult, microphone: PermissionResult, mediaLibrary: PermissionResult, allGranted: boolean }>}
 */
export async function checkAllCapturePermissions() {
  const [camera, microphone, mediaLibrary] = await Promise.all([
    getCameraPermission(),
    getMicrophonePermission(),
    getMediaLibraryPermission(),
  ]);

  return {
    camera,
    microphone,
    mediaLibrary,
    allGranted: camera.granted && mediaLibrary.granted,
  };
}

/**
 * Requests camera and media library permissions required for full recording & import workflows.
 *
 * @param {object} [options]
 * @param {boolean} [options.includeMicrophone=false] Whether to also prompt for microphone access
 * @returns {Promise<{ camera: PermissionResult, microphone: PermissionResult|null, mediaLibrary: PermissionResult, canRecord: boolean }>}
 */
export async function requestCapturePermissions(options = {}) {
  const { includeMicrophone = false } = options;
  const camera = await requestCameraPermission();
  const mediaLibrary = await requestMediaLibraryPermission();
  const microphone = includeMicrophone ? await requestMicrophonePermission() : null;

  return {
    camera,
    microphone,
    mediaLibrary,
    canRecord: camera.granted,
  };
}

/**
 * Opens the OS application settings screen so the user can manually enable denied permissions.
 *
 * @returns {Promise<boolean>}
 */
export async function openAppSettings() {
  try {
    await Linking.openSettings();
    return true;
  } catch {
    return false;
  }
}

export const permissionManager = {
  getCameraPermission,
  requestCameraPermission,
  getMicrophonePermission,
  requestMicrophonePermission,
  getMediaLibraryPermission,
  requestMediaLibraryPermission,
  checkAllCapturePermissions,
  requestCapturePermissions,
  openAppSettings,
};
