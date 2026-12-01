/**
 * @fileoverview Center of Mass (CoM) estimation using de Leva (1996) segmental mass parameters.
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';

/**
 * Segmental mass percentages (de Leva, 1996, Adjustments to Zatsiorsky-Seluyanov's data).
 * Sum of weights = 1.00.
 */
export const SEGMENT_MASS_PERCENTAGES = Object.freeze({
  head: 0.0694,
  trunk: 0.4346,
  upperArm: 0.0271,
  forearm: 0.0162,
  hand: 0.0061,
  thigh: 0.1416,
  shank: 0.0433,
  foot: 0.0137,
});

function midpoint(a, b) {
  if (!a || !b) return null;
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: ((a.z || 0) + (b.z || 0)) / 2 };
}

/**
 * Estimates whole-body Center of Mass in normalized coordinates [0, 1].
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {{x:number, y:number, z:number}}
 */
export function estimateCenterOfMass(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 33) {
    return { x: 0.5, y: 0.5, z: 0 };
  }

  const head = landmarks[LandmarkIndex.NOSE];
  const midShoulder = midpoint(
    landmarks[LandmarkIndex.LEFT_SHOULDER],
    landmarks[LandmarkIndex.RIGHT_SHOULDER]
  );
  const midHip = midpoint(
    landmarks[LandmarkIndex.LEFT_HIP],
    landmarks[LandmarkIndex.RIGHT_HIP]
  );
  const trunkCenter = midpoint(midShoulder, midHip);

  const segments = [
    { point: head, weight: SEGMENT_MASS_PERCENTAGES.head },
    { point: trunkCenter, weight: SEGMENT_MASS_PERCENTAGES.trunk },
    {
      point: midpoint(landmarks[LandmarkIndex.LEFT_SHOULDER], landmarks[LandmarkIndex.LEFT_ELBOW]),
      weight: SEGMENT_MASS_PERCENTAGES.upperArm,
    },
    {
      point: midpoint(landmarks[LandmarkIndex.RIGHT_SHOULDER], landmarks[LandmarkIndex.RIGHT_ELBOW]),
      weight: SEGMENT_MASS_PERCENTAGES.upperArm,
    },
    {
      point: midpoint(landmarks[LandmarkIndex.LEFT_ELBOW], landmarks[LandmarkIndex.LEFT_WRIST]),
      weight: SEGMENT_MASS_PERCENTAGES.forearm + SEGMENT_MASS_PERCENTAGES.hand,
    },
    {
      point: midpoint(landmarks[LandmarkIndex.RIGHT_ELBOW], landmarks[LandmarkIndex.RIGHT_WRIST]),
      weight: SEGMENT_MASS_PERCENTAGES.forearm + SEGMENT_MASS_PERCENTAGES.hand,
    },
    {
      point: midpoint(landmarks[LandmarkIndex.LEFT_HIP], landmarks[LandmarkIndex.LEFT_KNEE]),
      weight: SEGMENT_MASS_PERCENTAGES.thigh,
    },
    {
      point: midpoint(landmarks[LandmarkIndex.RIGHT_HIP], landmarks[LandmarkIndex.RIGHT_KNEE]),
      weight: SEGMENT_MASS_PERCENTAGES.thigh,
    },
    {
      point: midpoint(landmarks[LandmarkIndex.LEFT_KNEE], landmarks[LandmarkIndex.LEFT_ANKLE]),
      weight: SEGMENT_MASS_PERCENTAGES.shank,
    },
    {
      point: midpoint(landmarks[LandmarkIndex.RIGHT_KNEE], landmarks[LandmarkIndex.RIGHT_ANKLE]),
      weight: SEGMENT_MASS_PERCENTAGES.shank,
    },
    {
      point: midpoint(landmarks[LandmarkIndex.LEFT_HEEL], landmarks[LandmarkIndex.LEFT_FOOT_INDEX]),
      weight: SEGMENT_MASS_PERCENTAGES.foot,
    },
    {
      point: midpoint(landmarks[LandmarkIndex.RIGHT_HEEL], landmarks[LandmarkIndex.RIGHT_FOOT_INDEX]),
      weight: SEGMENT_MASS_PERCENTAGES.foot,
    },
  ];

  let sumX = 0;
  let sumY = 0;
  let sumZ = 0;
  let totalWeight = 0;

  for (const seg of segments) {
    if (seg.point) {
      sumX += seg.point.x * seg.weight;
      sumY += seg.point.y * seg.weight;
      sumZ += (seg.point.z || 0) * seg.weight;
      totalWeight += seg.weight;
    }
  }

  if (totalWeight <= 0) return { x: 0.5, y: 0.5, z: 0 };

  return {
    x: sumX / totalWeight,
    y: sumY / totalWeight,
    z: sumZ / totalWeight,
  };
}

/**
 * Tracks Center of Mass across a sequence of landmark frames.
 *
 * @param {Array<{frameIndex:number, timestampMs:number, landmarks:Array}>} landmarkFrames
 * @returns {Array<{frameIndex:number, timestampMs:number, x:number, y:number, z:number}>}
 */
export function trackCOMOverTime(landmarkFrames) {
  if (!Array.isArray(landmarkFrames)) return [];
  return landmarkFrames.map((frame) => {
    const com = estimateCenterOfMass(frame.landmarks);
    return {
      frameIndex: frame.frameIndex,
      timestampMs: frame.timestampMs,
      ...com,
    };
  });
}

