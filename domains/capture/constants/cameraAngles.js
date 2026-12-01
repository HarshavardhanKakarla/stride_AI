/**
 * @fileoverview Camera angle configurations for Side, Front, and Rear running capture.
 */

export const CAMERA_ANGLES = Object.freeze({
  side: {
    id: 'side',
    title: 'Side View',
    subtitle: 'Sagittal Plane Analysis',
    distance: '3–5 meters',
    orientation: 'Perpendicular (90°) to running path',
    metrics: ['Torso Lean', 'Knee Drive', 'Foot Strike', 'Overstriding', 'Cadence', 'Vertical Oscillation'],
    description: 'Best for analyzing stride mechanics, foot strike, overstriding, and forward lean.',
  },
  front: {
    id: 'front',
    title: 'Front View',
    subtitle: 'Frontal Plane Analysis',
    distance: '3–5 meters',
    orientation: 'Directly facing the runner',
    metrics: ['Pelvic Drop', 'Knee Tracking', 'Dynamic Valgus', 'Arm Crossover', 'Shoulder Tilt'],
    description: 'Best for detecting pelvic drop, knee valgus, and arm swing symmetry.',
  },
  rear: {
    id: 'rear',
    title: 'Rear View',
    subtitle: 'Posterior Plane Analysis',
    distance: '3–5 meters',
    orientation: 'Directly behind the runner',
    metrics: ['Spine Alignment', 'Pelvic Rotation', 'Hip Stability', 'Foot Crossover', 'Leg Symmetry'],
    description: 'Best for evaluating spinal alignment, hip stability, and rear foot crossover.',
  },
});

export const CAMERA_ANGLE_LIST = Object.values(CAMERA_ANGLES);

