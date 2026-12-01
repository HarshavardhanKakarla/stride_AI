/**
 * @fileoverview Camera lifecycle & VisionCamera permission management hook.
 */

import { useEffect, useState, useCallback } from 'react';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import {
  openAppSettings,
  requestMediaLibraryPermission,
} from '../../../platform/permissions';

export function useCamera() {
  const [hasPermission, setHasPermission] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState('not-determined');
  const [isChecking, setIsChecking] = useState(true);
  const [cameraPosition, setCameraPosition] = useState('back');
  const device = useCameraDevice(cameraPosition);

  const checkPermissions = useCallback(async () => {
    setIsChecking(true);
    try {
      let status = Camera.getCameraPermissionStatus?.();
      if (status !== 'granted') {
        status = await Camera.requestCameraPermission();
      }
      const granted = status === 'granted';
      setPermissionStatus(status || (granted ? 'granted' : 'denied'));
      setHasPermission(granted);

      // Request media library non-blockingly so import/export stays ready
      requestMediaLibraryPermission().catch(() => {});
      setIsChecking(false);
      return granted;
    } catch {
      setPermissionStatus('denied');
      setHasPermission(false);
      setIsChecking(false);
      return false;
    }
  }, []);

  useEffect(() => {
    checkPermissions();
  }, [checkPermissions]);

  const toggleFacing = useCallback(() => {
    setCameraPosition((prev) => (prev === 'back' ? 'front' : 'back'));
  }, []);

  return {
    device,
    hasPermission,
    permissionStatus,
    isChecking,
    cameraPosition,
    toggleFacing,
    requestPermissions: checkPermissions,
    openSettings: openAppSettings,
  };
}
