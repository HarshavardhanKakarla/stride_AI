/**
 * @fileoverview Front-view frontal-plane biomechanics analysis pipeline.
 */

import { analyzePosture } from '../postureAnalyzer';
import {
  analyzeArmSwingSymmetry,
  analyzeFootPlacementSymmetry,
  analyzeLegSymmetry,
} from '../symmetryAnalyzer';
import { analyzeArmSwing } from '../armSwingAnalyzer';
import { analyzePelvicDrop } from '../pelvicAnalyzer';
import { estimateDynamicValgus } from '../dynamicValgusEstimator';
import { GaitEventType } from '../../../contracts/GaitEventContract';

/**
 * Executes complete frontal (front-view) running biomechanics analysis.
 *
 * @param {Array<{frameIndex:number, timestampMs:number, landmarks:Array}>} landmarkFrames
 * @param {Array<import('../../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @param {{fps?:number}} [options]
 * @returns {object}
 */
export function analyzeFrontView(landmarkFrames, gaitEvents, options = {}) {
  const fps = options.fps || 30;
  const posture = analyzePosture(landmarkFrames, 'front');
  const armSymmetry = analyzeArmSwingSymmetry(landmarkFrames);
  const armSwing = analyzeArmSwing(landmarkFrames);
  const footPlacement = analyzeFootPlacementSymmetry(landmarkFrames);
  const legSymmetry = analyzeLegSymmetry(landmarkFrames);
  const pelvic = analyzePelvicDrop(landmarkFrames, gaitEvents);

  let maxValgusLeft = 0;
  let maxValgusRight = 0;
  for (const frame of landmarkFrames) {
    if (!frame.landmarks || frame.landmarks.length < 33) continue;
    const lv = estimateDynamicValgus(frame.landmarks, 'left');
    const rv = estimateDynamicValgus(frame.landmarks, 'right');
    if (lv.angle > maxValgusLeft) maxValgusLeft = lv.angle;
    if (rv.angle > maxValgusRight) maxValgusRight = rv.angle;
  }

  const events = [...(gaitEvents || [])];
  if (pelvic.maxDrop > 5) {
    events.push({
      type: GaitEventType.STABILITY_LOSS,
      frameIndex: pelvic.frameIndex,
      timestampMs: pelvic.frameIndex * (1000 / fps),
      side: pelvic.side,
      label: `Pelvic Drop (${pelvic.maxDrop}°)`,
      data: { drop: pelvic.maxDrop },
    });
  }

  const avgAsym =
    (armSymmetry.symmetryIndex + footPlacement.symmetryIndex + legSymmetry.symmetryIndex) / 3;

  return {
    cameraAngle: 'front',
    posture: {
      headAlignment: posture.headAlignment,
      shoulderTilt: posture.shoulderTilt,
      shoulderStability: posture.shoulderStability,
      pelvicStability: pelvic.stabilityScore,
      pelvicDrop: pelvic.maxDrop,
      pelvicDropSide: pelvic.side,
      pelvicDropFrame: pelvic.frameIndex,
    },
    armMechanics: {
      ...armSwing,
      armSwingSymmetry: Math.max(0, Math.round(100 - armSymmetry.symmetryIndex)),
    },
    kneeTracking: {
      leftValgusDeg: maxValgusLeft,
      rightValgusDeg: maxValgusRight,
      maxValgusDeg: Math.max(maxValgusLeft, maxValgusRight),
    },
    symmetry: {
      overallSymmetry: Math.max(0, Math.round(100 - avgAsym)),
      armSwingSymmetry: armSymmetry.symmetryIndex,
      footPlacementSymmetry: footPlacement.symmetryIndex,
      legSymmetry: legSymmetry.symmetryIndex,
    },
    events: events.sort((a, b) => a.frameIndex - b.frameIndex),
  };
}

