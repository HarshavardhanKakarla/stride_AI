/**
 * @fileoverview Research-backed biomechanics reference ranges and scoring configuration.
 */

export const IDEAL_RANGES = Object.freeze({
  cadence: { min: 170, max: 185, unit: 'spm', citation: 'Heiderscheit et al. 2011' },
  verticalOscillation: { min: 5, max: 8.5, unit: 'cm', citation: 'Ferris et al. 1998' },
  groundContactTime: { min: 180, max: 270, unit: 'ms', citation: 'Moore 2016' },
  strideLength: { min: 1.1, max: 1.6, unit: 'm', citation: 'Cavanagh & Kram 1989' },
  kneeFlexion: { min: 35, max: 45, unit: '°', citation: 'Novacheck 1998' },
  kneeDrive: { min: 60, max: 85, unit: '°', citation: 'Novacheck 1998' },
  hipExtension: { min: 160, max: 175, unit: '°', citation: 'Schache et al. 2000' },
  torsoLean: { min: 5, max: 15, unit: '°', citation: 'Teng & Powers 2015' },
  headAlignment: { min: 0, max: 6, unit: '°', citation: 'Clinical Gait Standard' },
  pelvicDrop: { min: 0, max: 5, unit: '°', citation: 'Powers 2010' },
  shoulderTilt: { min: 0, max: 4, unit: '°', citation: 'Clinical Gait Standard' },
  spineAlignment: { min: 0, max: 4, unit: '°', citation: 'Clinical Gait Standard' },
  dynamicValgus: { min: 0, max: 6, unit: '°', citation: 'Powers 2010' },
  symmetryIndex: { min: 0, max: 8, unit: '%', citation: 'Robinson et al. 1987' },
  overstrideDistance: { min: 0, max: 0.06, unit: 'norm', citation: 'Heiderscheit et al. 2011' },
});

/**
 * Returns angle-specific scoring configuration.
 *
 * @param {'side'|'front'|'rear'} cameraAngle
 * @returns {object}
 */
export function getScoringConfig(cameraAngle) {
  return {
    cameraAngle,
    idealRanges: IDEAL_RANGES,
  };
}

