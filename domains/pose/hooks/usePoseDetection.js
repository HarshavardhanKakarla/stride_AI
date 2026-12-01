/**
 * @fileoverview Hook for MediaPipe pose detection lifecycle and frame processing.
 */

import { useCallback } from 'react';
import { usePoseStore } from '../store/poseStore';
import { processPoseFrame } from '../workers/poseWorker';

export function usePoseDetection() {
  const setCurrentPose = usePoseStore((s) => s.setCurrentPose);
  const appendFrame = usePoseStore((s) => s.appendFrame);
  const setDetecting = usePoseStore((s) => s.setDetecting);
  const isDetecting = usePoseStore((s) => s.isDetecting);

  const onPoseDetected = useCallback(
    (rawLandmarks, frameIndex = 0, timestampMs = Date.now(), recordFrame = false) => {
      const result = processPoseFrame(rawLandmarks);
      setCurrentPose(
        result.landmarks,
        result.confidence,
        result.fullBodyDetected,
        result.warnings
      );
      if (recordFrame && result.landmarks.length > 0) {
        appendFrame({
          frameIndex,
          timestampMs,
          confidence: result.confidence,
          landmarks: result.landmarks,
        });
      }
      return result;
    },
    [setCurrentPose, appendFrame]
  );

  return {
    isDetecting,
    setDetecting,
    onPoseDetected,
  };
}

