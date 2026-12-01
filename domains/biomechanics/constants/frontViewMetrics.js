/**
 * @fileoverview Front-view metric display configuration.
 */

export const FRONT_VIEW_METRICS = Object.freeze([
  { key: 'pelvicDrop', path: 'posture.pelvicDrop', label: 'Pelvic Drop', unit: '°', ideal: '< 5' },
  { key: 'maxValgusDeg', path: 'kneeTracking.maxValgusDeg', label: 'Dynamic Valgus', unit: '°', ideal: '< 6' },
  { key: 'shoulderTilt', path: 'posture.shoulderTilt', label: 'Shoulder Tilt', unit: '°', ideal: '< 4' },
  { key: 'headAlignment', path: 'posture.headAlignment', label: 'Head Tilt', unit: '°', ideal: '< 6' },
  { key: 'armSwingSymmetry', path: 'armMechanics.armSwingSymmetry', label: 'Arm Symmetry', unit: '%', ideal: '> 90' },
  { key: 'overallSymmetry', path: 'symmetry.overallSymmetry', label: 'Overall Symmetry', unit: '%', ideal: '> 90' },
]);

