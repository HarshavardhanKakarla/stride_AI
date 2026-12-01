/**
 * @fileoverview View-specific scoring pipelines (Side, Front, Rear) producing ScoreContract objects.
 */

import { scoreMetric } from './metricScorer';
import { scoreCategoryMetrics, CATEGORY_WEIGHTS } from './categoryScorer';
import { computeOverallScore } from './overallScorer';
import { IDEAL_RANGES } from './scoringRules';

function scoreFootStrikeType(dominant) {
  if (dominant === 'midfoot') return 96;
  if (dominant === 'forefoot') return 88;
  return 72; // heel strike
}

/**
 * Scores a Side-view biomechanics analysis result.
 *
 * @param {object} analysis
 * @returns {object}
 */
export function scoreSideView(analysis) {
  const postureMetrics = {
    headAlignment: scoreMetric(analysis?.posture?.headAlignment ?? 3, IDEAL_RANGES.headAlignment.min, IDEAL_RANGES.headAlignment.max),
    torsoLean: scoreMetric(analysis?.posture?.torsoLean ?? 10, IDEAL_RANGES.torsoLean.min, IDEAL_RANGES.torsoLean.max),
    shoulderStability: analysis?.posture?.shoulderStability ?? 85,
    pelvicStability: analysis?.posture?.pelvicStability ?? 85,
  };

  const stabilityMetrics = {
    pelvicStability: analysis?.posture?.pelvicStability ?? 85,
    shoulderStability: analysis?.posture?.shoulderStability ?? 85,
  };

  const symmetryMetrics = {
    overallSymmetry: analysis?.symmetry?.overallSymmetry ?? 85,
  };

  const footStrikeMetrics = {
    footStrikeType: scoreFootStrikeType(analysis?.footStrike?.dominant || 'midfoot'),
    overstriding: scoreMetric(
      analysis?.footStrike?.overstrideDistance ?? 0.04,
      IDEAL_RANGES.overstrideDistance.min,
      IDEAL_RANGES.overstrideDistance.max
    ),
  };

  const efficiencyMetrics = {
    cadence: scoreMetric(analysis?.gait?.cadence || 175, IDEAL_RANGES.cadence.min, IDEAL_RANGES.cadence.max),
    verticalOscillation: scoreMetric(analysis?.gait?.verticalOscillation ?? 7, IDEAL_RANGES.verticalOscillation.min, IDEAL_RANGES.verticalOscillation.max),
    groundContactTime: scoreMetric(analysis?.gait?.groundContactTime || 235, IDEAL_RANGES.groundContactTime.min, IDEAL_RANGES.groundContactTime.max),
    strideLength: scoreMetric(analysis?.gait?.strideLength || 1.35, IDEAL_RANGES.strideLength.min, IDEAL_RANGES.strideLength.max),
  };

  const categories = {
    posture: scoreCategoryMetrics(postureMetrics, CATEGORY_WEIGHTS.posture),
    stability: scoreCategoryMetrics(stabilityMetrics, CATEGORY_WEIGHTS.stability),
    symmetry: scoreCategoryMetrics(symmetryMetrics, CATEGORY_WEIGHTS.symmetry),
    footStrike: scoreCategoryMetrics(footStrikeMetrics, CATEGORY_WEIGHTS.footStrike),
    efficiency: scoreCategoryMetrics(efficiencyMetrics, CATEGORY_WEIGHTS.efficiency),
  };

  const overall = computeOverallScore(categories);
  return {
    overall,
    sideView: overall,
    frontView: null,
    rearView: null,
    categories,
  };
}

/**
 * Scores a Front-view biomechanics analysis result.
 *
 * @param {object} analysis
 * @returns {object}
 */
export function scoreFrontView(analysis) {
  const categories = {
    posture: scoreCategoryMetrics({
      headAlignment: scoreMetric(analysis?.posture?.headAlignment ?? 2, IDEAL_RANGES.headAlignment.min, IDEAL_RANGES.headAlignment.max),
      shoulderStability: analysis?.posture?.shoulderStability ?? 85,
      pelvicStability: analysis?.posture?.pelvicStability ?? 85,
    }),
    stability: scoreCategoryMetrics({
      pelvicDrop: scoreMetric(analysis?.posture?.pelvicDrop ?? 3, IDEAL_RANGES.pelvicDrop.min, IDEAL_RANGES.pelvicDrop.max),
      pelvicStability: analysis?.posture?.pelvicStability ?? 85,
      valgus: scoreMetric(analysis?.kneeTracking?.maxValgusDeg ?? 4, IDEAL_RANGES.dynamicValgus.min, IDEAL_RANGES.dynamicValgus.max),
    }),
    symmetry: scoreCategoryMetrics({
      overallSymmetry: analysis?.symmetry?.overallSymmetry ?? 85,
      armSwingSymmetry: analysis?.armMechanics?.armSwingSymmetry ?? 85,
    }),
    footStrike: scoreCategoryMetrics({
      footPlacement: scoreMetric(analysis?.symmetry?.footPlacementSymmetry ?? 5, IDEAL_RANGES.symmetryIndex.min, IDEAL_RANGES.symmetryIndex.max),
    }),
    efficiency: scoreCategoryMetrics({
      armCrossover: analysis?.armMechanics?.crossoverDetected ? 70 : 95,
      kneeTracking: scoreMetric(analysis?.kneeTracking?.maxValgusDeg ?? 4, IDEAL_RANGES.dynamicValgus.min, IDEAL_RANGES.dynamicValgus.max),
    }),
  };

  const overall = computeOverallScore(categories);
  return {
    overall,
    sideView: null,
    frontView: overall,
    rearView: null,
    categories,
  };
}

/**
 * Scores a Rear-view biomechanics analysis result.
 *
 * @param {object} analysis
 * @returns {object}
 */
export function scoreRearView(analysis) {
  const categories = {
    posture: scoreCategoryMetrics({
      spineAlignment: scoreMetric(analysis?.posture?.spineAlignment ?? 2, IDEAL_RANGES.spineAlignment.min, IDEAL_RANGES.spineAlignment.max),
      shoulderStability: analysis?.posture?.shoulderStability ?? 85,
    }),
    stability: scoreCategoryMetrics({
      pelvicDrop: scoreMetric(analysis?.posture?.pelvicDrop ?? 3, IDEAL_RANGES.pelvicDrop.min, IDEAL_RANGES.pelvicDrop.max),
      pelvicStability: analysis?.posture?.pelvicStability ?? 85,
    }),
    symmetry: scoreCategoryMetrics({
      overallSymmetry: analysis?.symmetry?.overallSymmetry ?? 85,
      leftRightBalance: analysis?.symmetry?.leftRightBalance ?? 85,
    }),
    footStrike: scoreCategoryMetrics({
      footPlacement: scoreMetric(analysis?.symmetry?.footPlacementSymmetry ?? 5, IDEAL_RANGES.symmetryIndex.min, IDEAL_RANGES.symmetryIndex.max),
    }),
    efficiency: scoreCategoryMetrics({
      legSymmetry: scoreMetric(analysis?.symmetry?.legSymmetry ?? 5, IDEAL_RANGES.symmetryIndex.min, IDEAL_RANGES.symmetryIndex.max),
    }),
  };

  const overall = computeOverallScore(categories);
  return {
    overall,
    sideView: null,
    frontView: null,
    rearView: overall,
    categories,
  };
}

