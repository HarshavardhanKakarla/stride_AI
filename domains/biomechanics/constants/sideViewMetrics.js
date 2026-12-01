/**
 * @fileoverview Side-view metric display configuration.
 */

export const SIDE_VIEW_METRICS = Object.freeze([
  { key: 'cadence', path: 'gait.cadence', label: 'Cadence', unit: 'spm', ideal: '170–185' },
  { key: 'strideLength', path: 'gait.strideLength', label: 'Est. Stride Length', unit: 'm', ideal: '1.1–1.6' },
  { key: 'verticalOscillation', path: 'gait.verticalOscillation', label: 'Vertical Oscillation', unit: 'cm', ideal: '5.0–8.5' },
  { key: 'groundContactTime', path: 'gait.groundContactTime', label: 'Ground Contact', unit: 'ms', ideal: '180–270' },
  { key: 'torsoLean', path: 'posture.torsoLean', label: 'Torso Lean', unit: '°', ideal: '5–15' },
  { key: 'kneeFlexion', path: 'gait.kneeFlexion', label: 'Knee Flexion', unit: '°', ideal: '35–45' },
  { key: 'kneeDrive', path: 'gait.kneeDrive', label: 'Max Knee Drive', unit: '°', ideal: '60–85' },
  { key: 'hipExtension', path: 'gait.hipExtension', label: 'Hip Extension', unit: '°', ideal: '160–175' },
]);

