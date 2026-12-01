/**
 * @fileoverview Hook for reading current pose landmarks and detection status.
 */

import { usePoseStore } from '../store/poseStore';

export function useLandmarks() {
  const currentLandmarks = usePoseStore((s) => s.currentLandmarks);
  const confidence = usePoseStore((s) => s.confidence);
  const fullBodyDetected = usePoseStore((s) => s.fullBodyDetected);
  const warnings = usePoseStore((s) => s.warnings);
  const frameBuffer = usePoseStore((s) => s.frameBuffer);

  return {
    currentLandmarks,
    confidence,
    fullBodyDetected,
    warnings,
    frameBuffer,
  };
}

