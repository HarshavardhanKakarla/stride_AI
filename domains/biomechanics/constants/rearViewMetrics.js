/**
 * @fileoverview Rear-view metric display configuration.
 */

export const REAR_VIEW_METRICS = Object.freeze([
  { key: 'spineAlignment', path: 'posture.spineAlignment', label: 'Spine Alignment', unit: '°', ideal: '< 4' },
  { key: 'pelvicDrop', path: 'posture.pelvicDrop', label: 'Pelvic Drop', unit: '°', ideal: '< 5' },
  { key: 'pelvicRotation', path: 'posture.pelvicRotation', label: 'Pelvic Rotation', unit: '°', ideal: '< 10' },
  { key: 'pelvicStability', path: 'posture.pelvicStability', label: 'Hip Stability', unit: '%', ideal: '> 85' },
  { key: 'leftRightBalance', path: 'symmetry.leftRightBalance', label: 'L/R Balance', unit: '%', ideal: '> 90' },
  { key: 'overallSymmetry', path: 'symmetry.overallSymmetry', label: 'Overall Symmetry', unit: '%', ideal: '> 90' },
]);

