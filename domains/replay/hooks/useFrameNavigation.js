/**
 * @fileoverview Synchronizes current frame index with landmark data and joint angles.
 */

import { useMemo } from 'react';
import { useReplayStore } from '../store/replayStore';
import { calculateAllJointAngles } from '../../../engine/biomechanics/angleCalculator';
import { estimateCenterOfMass } from '../../../engine/biomechanics/centerOfMass';

export function useFrameNavigation(landmarkFrames = []) {
  const currentFrame = useReplayStore((s) => s.currentFrame);

  const frameData = useMemo(() => {
    if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
      return { landmarks: null, angles: null, com: null };
    }
    const clampedIdx = Math.max(0, Math.min(landmarkFrames.length - 1, currentFrame));
    const frame = landmarkFrames[clampedIdx];
    const landmarks = frame?.landmarks || null;

    return {
      landmarks,
      angles: landmarks ? calculateAllJointAngles(landmarks) : null,
      com: landmarks ? estimateCenterOfMass(landmarks) : null,
    };
  }, [landmarkFrames, currentFrame]);

  return frameData;
}

