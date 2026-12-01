/**
 * @fileoverview Rear-view posterior biomechanics analysis pipeline.
 */

import { analyzePosture } from '../postureAnalyzer';
import { analyzeSpineAlignment } from '../spineAnalyzer';
import { analyzePelvicDrop, analyzePelvicRotation } from '../pelvicAnalyzer';
import {
  analyzeFootPlacementSymmetry,
  analyzeLegSymmetry,
} from '../symmetryAnalyzer';
import { GaitEventType } from '../../../contracts/GaitEventContract';

/**
 * Executes complete posterior (rear-view) running biomechanics analysis.
 *
 * @param {Array<{frameIndex:number, timestampMs:number, landmarks:Array}>} landmarkFrames
 * @param {Array<import('../../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @param {{fps?:number}} [options]
 * @returns {object}
 */
export function analyzeRearView(landmarkFrames, gaitEvents, options = {}) {
  const fps = options.fps || 30;
  const posture = analyzePosture(landmarkFrames, 'rear');
  const pelvic = analyzePelvicDrop(landmarkFrames, gaitEvents);
  const pelvicRotation = analyzePelvicRotation(landmarkFrames);
  const footPlacement = analyzeFootPlacementSymmetry(landmarkFrames);
  const legSymmetry = analyzeLegSymmetry(landmarkFrames);

  let spineDevSum = 0;
  let spineRotSum = 0;
  let count = 0;
  for (const frame of landmarkFrames) {
    if (!frame.landmarks || frame.landmarks.length < 33) continue;
    const spine = analyzeSpineAlignment(frame.landmarks);
    spineDevSum += spine.lateralDeviationDeg;
    spineRotSum += spine.rotationDeg;
    count++;
  }

  const events = [...(gaitEvents || [])];
  if (pelvic.maxDrop > 5) {
    events.push({
      type: GaitEventType.STABILITY_LOSS,
      frameIndex: pelvic.frameIndex,
      timestampMs: pelvic.frameIndex * (1000 / fps),
      side: pelvic.side,
      label: `Pelvic Drop (${pelvic.maxDrop}°)`,
    });
  }

  const avgAsym = (footPlacement.symmetryIndex + legSymmetry.symmetryIndex) / 2;

  return {
    cameraAngle: 'rear',
    posture: {
      spineAlignment: count ? Math.round((spineDevSum / count) * 10) / 10 : 0,
      spineRotation: count ? Math.round((spineRotSum / count) * 10) / 10 : 0,
      shoulderStability: posture.shoulderStability,
      pelvicStability: pelvic.stabilityScore,
      pelvicDrop: pelvic.maxDrop,
      pelvicDropSide: pelvic.side,
      pelvicRotation: pelvicRotation.maxRotationDeg,
    },
    symmetry: {
      overallSymmetry: Math.max(0, Math.round(100 - avgAsym)),
      footPlacementSymmetry: footPlacement.symmetryIndex,
      legSymmetry: legSymmetry.symmetryIndex,
      leftRightBalance: Math.max(0, Math.round(100 - footPlacement.symmetryIndex)),
    },
    events: events.sort((a, b) => a.frameIndex - b.frameIndex),
  };
}

