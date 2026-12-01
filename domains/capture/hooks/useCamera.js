/**
 * @fileoverview Camera lifecycle & permission management hook.
 */

import { useEffect, useState, useCallback } from 'react';
import { useCameraDevice } from 'react-native-vision-camera';
import { requestCameraPermission, requestMediaLibraryPermission } from '../../../platform/permissions';

export function useCamera() {
  const [hasPermission, setHasPermission] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [cameraPosition, setCameraPosition] = useState('back');
  const device = useCameraDevice(cameraPosition);

  const checkPermissions = useCallback(async () => {
    setIsChecking(true);
    const camGranted = await requestCameraPermission();
    await requestMediaLibraryPermission();
    setHasPermission(camGranted);
    setIsChecking(false);
    return camGranted;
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
    isChecking,
    cameraPosition,
    toggleFacing,
    requestPermissions: checkPermissions,
  };
}

