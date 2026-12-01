/**
 * @fileoverview Side-view sagittal biomechanics analysis pipeline.
 */

import {
  getKneeFlexion,
  getHipExtension,
  getAnkleDorsiflexion,
} from '../angleCalculator';
import { estimateCadence } from '../cadenceEstimator';
import { estimateStrideLength } from '../strideLengthEstimator';
import { calculateVerticalOscillation, extractCOMTrajectory } from '../verticalOscillation';
import { estimateGroundContactTime } from '../groundContactEstimator';
import { getFootStrikeDistribution } from '../footStrikeClassifier';
import { detectOverstriding } from '../overstridingDetector';
import { analyzePosture } from '../postureAnalyzer';
import { analyzeLegSymmetry } from '../symmetryAnalyzer';
import { GaitEventType } from '../../../contracts/GaitEventContract';

/**
 * Executes complete sagittal (side-view) running biomechanics analysis.
 *
 * @param {Array<{frameIndex:number, timestampMs:number, landmarks:Array}>} landmarkFrames
 * @param {Array<import('../../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @param {{fps?:number, athleteHeightMeters?:number}} [options]
 * @returns {object} Full side-view analysis result
 */
export function analyzeSideView(landmarkFrames, gaitEvents, options = {}) {
  const fps = options.fps || 30;
  const heightM = options.athleteHeightMeters || 1.75;

  const posture = analyzePosture(landmarkFrames, 'side');
  const cadence = estimateCadence(gaitEvents);
  const strideLength = estimateStrideLength(landmarkFrames, gaitEvents, heightM);
  const comTrajectory = extractCOMTrajectory(landmarkFrames);
  const verticalOscillation = calculateVerticalOscillation(comTrajectory);
  const groundContactTime = estimateGroundContactTime(gaitEvents, fps);
  const footStrike = getFootStrikeDistribution(landmarkFrames, gaitEvents);
  const overstriding = detectOverstriding(landmarkFrames, gaitEvents);
  const legSymmetry = analyzeLegSymmetry(landmarkFrames);

  // Aggregate peak & midstance joint angles
  let kneeFlexionSum = 0;
  let maxKneeDrive = 0;
  let maxHipExtension = 0;
  let ankleDorsiSum = 0;
  let count = 0;

  for (const frame of landmarkFrames) {
    if (!frame.landmarks || frame.landmarks.length < 33) continue;
    const kf = (getKneeFlexion(frame.landmarks, 'left') + getKneeFlexion(frame.landmarks, 'right')) / 2;
    const peakKf = Math.max(
      getKneeFlexion(frame.landmarks, 'left'),
      getKneeFlexion(frame.landmarks, 'right')
    );
    const he = Math.max(
      getHipExtension(frame.landmarks, 'left'),
      getHipExtension(frame.landmarks, 'right')
    );
    const ad = (getAnkleDorsiflexion(frame.landmarks, 'left') + getAnkleDorsiflexion(frame.landmarks, 'right')) / 2;

    kneeFlexionSum += kf;
    if (peakKf > maxKneeDrive) maxKneeDrive = peakKf;
    if (he > maxHipExtension) maxHipExtension = he;
    ankleDorsiSum += ad;
    count++;
  }

  const events = [...(gaitEvents || [])];
  if (overstriding.detected) {
    events.push({
      type: GaitEventType.OVERSTRIDE_EVENT,
      frameIndex: overstriding.worstFrameIndex,
      timestampMs: overstriding.worstFrameIndex * (1000 / fps),
      side: null,
      label: 'Overstride Detected',
      data: { distance: overstriding.distance },
    });
  }

  return {
    cameraAngle: 'side',
    posture: {
      headAlignment: posture.headAlignment,
      torsoLean: posture.torsoLean,
      shoulderStability: posture.shoulderStability,
      pelvicStability: posture.pelvicStability,
    },
    gait: {
      cadence,
      strideLength,
      verticalOscillation,
      groundContactTime,
      kneeFlexion: count ? Math.round((kneeFlexionSum / count) * 10) / 10 : 0,
      kneeDrive: Math.round(maxKneeDrive * 10) / 10,
      hipExtension: Math.round(maxHipExtension * 10) / 10,
      ankleDorsiflexion: count ? Math.round((ankleDorsiSum / count) * 10) / 10 : 0,
    },
    symmetry: {
      overallSymmetry: Math.max(0, Math.round(100 - legSymmetry.symmetryIndex)),
      legSymmetry: legSymmetry.symmetryIndex,
    },
    footStrike: {
      ...footStrike,
      overstriding: overstriding.detected,
      overstrideDistance: overstriding.distance,
      overstrideSeverity: overstriding.severity,
      worstOverstrideFrame: overstriding.worstFrameIndex,
    },
    events: events.sort((a, b) => a.frameIndex - b.frameIndex),
  };
}

