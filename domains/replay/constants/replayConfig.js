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
  stridePath: false,
  groundContact: true,
  pelvicAlignment: true,
  shoulderAlignment: false,
});

export const INSPECTABLE_JOINTS = Object.freeze([
  {
    id: 'head',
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
    landmarkIndex: LandmarkIndex.RIGHT_ANKLE,
    label: 'Right Ankle Dorsiflexion',
    metricKey: 'ankleDorsiflexionRight',
    idealMin: 75,
    idealMax: 105,
    unit: '°',
    tip: 'Avoid excessive heel reaching ahead of your knee.',
  },
]);

