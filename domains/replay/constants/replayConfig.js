/**
 * @fileoverview Replay speed presets, overlay defaults, and inspectable joint definitions.
 */

import { LandmarkIndex } from '../../../contracts/LandmarkContract';

export const PLAYBACK_SPEEDS = Object.freeze([1.0, 0.5, 0.25, 0.1]);

export const DEFAULT_OVERLAYS = Object.freeze({
  skeleton: true,
  jointLabels: false,
  jointAngles: true,
  centerOfMass: true,
  stridePath: true,
  groundContact: true,
  pelvicAlignment: true,
  shoulderAlignment: false,
});

export const INSPECTABLE_JOINTS = Object.freeze([
  {
    id: 'head',
    shortLabel: 'Head',
    landmarkIndex: LandmarkIndex.NOSE,
    label: 'Head Alignment',
    metricKey: 'headAlignment',
    idealMin: 0,
    idealMax: 6,
    unit: '°',
    tip: 'Keep your gaze 10–15m ahead with ears stacked over shoulders.',
  },
  {
    id: 'left_shoulder',
    shortLabel: 'L Shoulder',
    landmarkIndex: LandmarkIndex.LEFT_SHOULDER,
    label: 'Left Shoulder',
    metricKey: 'shoulderAngleLeft',
    idealMin: 15,
    idealMax: 45,
    unit: '°',
    tip: 'Keep shoulders relaxed and swing arms forward-to-back, not across midline.',
  },
  {
    id: 'right_shoulder',
    shortLabel: 'R Shoulder',
    landmarkIndex: LandmarkIndex.RIGHT_SHOULDER,
    label: 'Right Shoulder',
    metricKey: 'shoulderAngleRight',
    idealMin: 15,
    idealMax: 45,
    unit: '°',
    tip: 'Match left and right arm swing amplitude for balanced rotation.',
  },
  {
    id: 'left_hip',
    shortLabel: 'L Hip',
    landmarkIndex: LandmarkIndex.LEFT_HIP,
    label: 'Left Hip Extension',
    metricKey: 'hipExtensionLeft',
    idealMin: 160,
    idealMax: 175,
    unit: '°',
    tip: 'Drive through full hip extension at toe-off without arching your lower back.',
  },
  {
    id: 'right_hip',
    shortLabel: 'R Hip',
    landmarkIndex: LandmarkIndex.RIGHT_HIP,
    label: 'Right Hip Extension',
    metricKey: 'hipExtensionRight',
    idealMin: 160,
    idealMax: 175,
    unit: '°',
    tip: 'Maintain strong glute engagement during push-off.',
  },
  {
    id: 'left_knee',
    shortLabel: 'L Knee',
    landmarkIndex: LandmarkIndex.LEFT_KNEE,
    label: 'Left Knee Flexion',
    metricKey: 'kneeFlexionLeft',
    idealMin: 35,
    idealMax: 45,
    unit: '°',
    tip: 'Softly bend the knee at midstance to absorb impact smoothly.',
  },
  {
    id: 'right_knee',
    shortLabel: 'R Knee',
    landmarkIndex: LandmarkIndex.RIGHT_KNEE,
    label: 'Right Knee Flexion',
    metricKey: 'kneeFlexionRight',
    idealMin: 35,
    idealMax: 45,
    unit: '°',
    tip: 'Focus on lifting your knee during swing phase for clean stride mechanics.',
  },
  {
    id: 'left_ankle',
    shortLabel: 'L Ankle',
    landmarkIndex: LandmarkIndex.LEFT_ANKLE,
    label: 'Left Ankle Dorsiflexion',
    metricKey: 'ankleDorsiflexionLeft',
    idealMin: 75,
    idealMax: 105,
    unit: '°',
    tip: 'Land with a neutral ankle beneath your center of mass.',
  },
  {
    id: 'right_ankle',
    shortLabel: 'R Ankle',
    landmarkIndex: LandmarkIndex.RIGHT_ANKLE,
    label: 'Right Ankle Dorsiflexion',
    metricKey: 'ankleDorsiflexionRight',
    idealMin: 75,
    idealMax: 105,
    unit: '°',
    tip: 'Avoid excessive heel reaching ahead of your knee.',
  },
]);

/**
 * Maps any major MediaPipe body landmark (including ears, elbows, wrists, heels, toes)
 * to its corresponding inspectable joint ID so every limb tap is responsive.
 */
export const LANDMARK_TO_INSPECTABLE_ID = Object.freeze({
  [LandmarkIndex.NOSE]: 'head',
  [LandmarkIndex.LEFT_EYE]: 'head',
  [LandmarkIndex.RIGHT_EYE]: 'head',
  [LandmarkIndex.LEFT_EAR]: 'head',
  [LandmarkIndex.RIGHT_EAR]: 'head',
  [LandmarkIndex.LEFT_SHOULDER]: 'left_shoulder',
  [LandmarkIndex.LEFT_ELBOW]: 'left_shoulder',
  [LandmarkIndex.LEFT_WRIST]: 'left_shoulder',
  [LandmarkIndex.RIGHT_SHOULDER]: 'right_shoulder',
  [LandmarkIndex.RIGHT_ELBOW]: 'right_shoulder',
  [LandmarkIndex.RIGHT_WRIST]: 'right_shoulder',
  [LandmarkIndex.LEFT_HIP]: 'left_hip',
  [LandmarkIndex.RIGHT_HIP]: 'right_hip',
  [LandmarkIndex.LEFT_KNEE]: 'left_knee',
  [LandmarkIndex.RIGHT_KNEE]: 'right_knee',
  [LandmarkIndex.LEFT_ANKLE]: 'left_ankle',
  [LandmarkIndex.LEFT_HEEL]: 'left_ankle',
  [LandmarkIndex.LEFT_FOOT_INDEX]: 'left_ankle',
  [LandmarkIndex.RIGHT_ANKLE]: 'right_ankle',
  [LandmarkIndex.RIGHT_HEEL]: 'right_ankle',
  [LandmarkIndex.RIGHT_FOOT_INDEX]: 'right_ankle',
});
