/**
 * @fileoverview Pre-recording setup validation against live pose landmarks.
 */

import { useMemo } from 'react';
import { SETUP_REQUIREMENTS } from '../constants/setupRequirements';
import { useCaptureStore } from '../store/captureStore';

/**
 * Validates full-body visibility, distance framing, and confidence before recording.
 *
 * @param {Array} landmarks
 * @param {number} confidence
 * @param {'side'|'front'|'rear'} cameraAngle
 */
export function useSetupValidation(landmarks, confidence = 0, cameraAngle = 'side') {
  const setupChecks = useCaptureStore((s) => s.setupChecks);

  const liveResult = useMemo(() => {
    if (!Array.isArray(landmarks) || landmarks.length < 33) {
      return {
        ...setupChecks,
        fullBodyVisible: false,
        distanceOk: false,
        allPassed: false,
        warnings: ['Position full body in frame'],
      };
    }

    const visibleCount = landmarks.filter((l) => (l?.visibility ?? 0) >= 0.5).length;
    const fullBodyVisible = visibleCount >= SETUP_REQUIREMENTS.MIN_VISIBLE_LANDMARKS;

    const ys = landmarks.map((l) => l?.y ?? 0.5);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const bodyHeight = maxY - minY;
    const distanceOk = bodyHeight >= 0.35 && bodyHeight <= 0.9;
    const lightingOk = confidence >= 0.45;

    const warnings = [];
    if (!fullBodyVisible) warnings.push('Body Partially Visible');
    if (bodyHeight > 0.9) warnings.push('Move Further from Camera');
    if (bodyHeight < 0.35) warnings.push('Move Closer to Camera');
    if (!lightingOk) warnings.push('Poor Lighting');

    return {
      fullBodyVisible,
      distanceOk,
      lightingOk,
      angleOk: true,
      cameraAngle,
      allPassed: fullBodyVisible && distanceOk && lightingOk,
      warnings,
    };
  }, [landmarks, confidence, cameraAngle, setupChecks]);

  return liveResult;
}

