/**
 * @fileoverview Synchronized skeleton overlay with tappable joints for ReplayScreen.
 */

import React from 'react';
import { SkeletonOverlay, LandmarkLabels } from '../../pose';
import { INSPECTABLE_JOINTS } from '../constants/replayConfig';

export function SkeletonReplayOverlay({
  landmarks,
  width,
  height,
  showSkeleton = true,
  showLabels = false,
  selectedJointId,
  onSelectJoint,
}) {
  if (!showSkeleton || !Array.isArray(landmarks)) return null;

  const selectedJoint = INSPECTABLE_JOINTS.find((j) => j.id === selectedJointId);

  const handleLandmarkPress = (landmarkIdx) => {
    const match = INSPECTABLE_JOINTS.find((j) => j.landmarkIndex === landmarkIdx);
    if (match && onSelectJoint) {
      onSelectJoint(match.id);
    }
  };

  return (
    <>
      <SkeletonOverlay
        landmarks={landmarks}
        width={width}
        height={height}
        selectedJointId={selectedJoint?.landmarkIndex}
        onJointPress={handleLandmarkPress}
      />
      <LandmarkLabels
        landmarks={landmarks}
        width={width}
        height={height}
        visible={showLabels}
      />
    </>
  );
}

export default SkeletonReplayOverlay;

