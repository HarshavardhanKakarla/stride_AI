/**
 * @fileoverview Synchronized skeleton overlay with reliable native Pressable joint hit-targets for ReplayScreen.
 */

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SkeletonOverlay, LandmarkLabels } from '../../pose';
import { INSPECTABLE_JOINTS, LANDMARK_TO_INSPECTABLE_ID } from '../constants/replayConfig';

const HIT_SIZE = 42;

export function SkeletonReplayOverlay({
  landmarks,
  width,
  height,
  showSkeleton = true,
  showLabels = false,
  selectedJointId,
  onSelectJoint,
}) {
  if (!showSkeleton || !Array.isArray(landmarks) || landmarks.length < 33 || !width || !height) {
    return null;
  }

  const selectedJoint = INSPECTABLE_JOINTS.find((j) => j.id === selectedJointId);
  const inspectableIndices = INSPECTABLE_JOINTS.map((j) => j.landmarkIndex);

  const tappableEntries = Object.entries(LANDMARK_TO_INSPECTABLE_ID)
    .map(([idxStr, jointId]) => {
      const idx = Number(idxStr);
      const lm = landmarks[idx];
      if (!lm || (lm.visibility ?? 1) < 0.25) return null;
      return { idx, jointId, x: lm.x * width, y: lm.y * height };
    })
    .filter(Boolean);

  return (
    <View style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="box-none">
      <SkeletonOverlay
        landmarks={landmarks}
        width={width}
        height={height}
        selectedJointId={selectedJoint?.landmarkIndex}
        inspectableIndices={inspectableIndices}
      />
      <LandmarkLabels
        landmarks={landmarks}
        width={width}
        height={height}
        visible={showLabels}
      />
      {onSelectJoint
        ? tappableEntries.map((item) => (
            <Pressable
              key={`hit-${item.idx}`}
              onPress={() => onSelectJoint(item.jointId)}
              accessibilityRole="button"
              accessibilityLabel={`Inspect ${item.jointId}`}
              style={[
                styles.hitTarget,
                {
                  left: item.x - HIT_SIZE / 2,
                  top: item.y - HIT_SIZE / 2,
                },
              ]}
            />
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hitTarget: {
    position: 'absolute',
    width: HIT_SIZE,
    height: HIT_SIZE,
    borderRadius: HIT_SIZE / 2,
  },
});

export default SkeletonReplayOverlay;
