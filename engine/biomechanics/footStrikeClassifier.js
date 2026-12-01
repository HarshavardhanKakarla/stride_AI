/**
 * @fileoverview Foot strike pattern classifier (heel, midfoot, forefoot).
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';

/**
 * Classifies foot strike from heel vs forefoot vertical position at initial contact.
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @param {'left'|'right'} [side='left']
 * @returns {'heel'|'midfoot'|'forefoot'}
 */
export function classifyFootStrike(landmarks, side = 'left') {
  if (!Array.isArray(landmarks) || landmarks.length < 33) return 'midfoot';

  const heelIdx = side === 'left' ? LandmarkIndex.LEFT_HEEL : LandmarkIndex.RIGHT_HEEL;
  const toeIdx = side === 'left' ? LandmarkIndex.LEFT_FOOT_INDEX : LandmarkIndex.RIGHT_FOOT_INDEX;
  const heel = landmarks[heelIdx];
  const toe = landmarks[toeIdx];

  if (!heel || !toe) return 'midfoot';

  // In image coordinates, larger y = lower (closer to ground)
  const diff = heel.y - toe.y;

  if (diff > 0.015) return 'heel';
  if (diff < -0.015) return 'forefoot';
  return 'midfoot';
}

/**
 * Classifies strike pattern from ankle-knee-hip sagittal alignment.
 *
 * @param {{x:number, y:number}} ankle
 * @param {{x:number, y:number}} knee
 * @param {{x:number, y:number}} hip
 * @returns {'heel'|'midfoot'|'forefoot'}
 */
export function classifyFromAnkleKneeRelation(ankle, knee, hip) {
  if (!ankle || !knee || !hip) return 'midfoot';
  const shinAngle = Math.atan2(ankle.x - knee.x, ankle.y - knee.y) * (180 / Math.PI);
  if (Math.abs(shinAngle) > 12) return 'heel';
  if (Math.abs(shinAngle) < 3) return 'forefoot';
  return 'midfoot';
}

/**
 * Computes distribution percentages of heel, midfoot, and forefoot strikes across contacts.
 *
 * @param {Array<{frameIndex:number, landmarks:Array}>} landmarkFrames
 * @param {Array<import('../../contracts/GaitEventContract').GaitEventContract>} gaitEvents
 * @returns {{heel:number, midfoot:number, forefoot:number, dominant:'heel'|'midfoot'|'forefoot'}}
 */
export function getFootStrikeDistribution(landmarkFrames, gaitEvents) {
  const counts = { heel: 0, midfoot: 0, forefoot: 0 };
  if (!Array.isArray(landmarkFrames) || landmarkFrames.length === 0) {
    return { heel: 0, midfoot: 100, forefoot: 0, dominant: 'midfoot' };
  }

  const frameMap = new Map(landmarkFrames.map((f, idx) => [f.frameIndex ?? idx, f]));
  const contacts = (gaitEvents || []).filter(
    (e) => e.type === 'left_contact' || e.type === 'right_contact'
  );

  for (const evt of contacts) {
    const frame = frameMap.get(evt.frameIndex);
    if (!frame?.landmarks) continue;
    const side = evt.side || (evt.type === 'left_contact' ? 'left' : 'right');
    const type = classifyFootStrike(frame.landmarks, side);
    counts[type]++;
  }

  const total = counts.heel + counts.midfoot + counts.forefoot;
  if (total === 0) {
    const fallback = classifyFootStrike(landmarkFrames[0].landmarks, 'left');
    return {
      heel: fallback === 'heel' ? 100 : 0,
      midfoot: fallback === 'midfoot' ? 100 : 0,
      forefoot: fallback === 'forefoot' ? 100 : 0,
      dominant: fallback,
    };
  }

  const heelPct = Math.round((counts.heel / total) * 100);
  const midfootPct = Math.round((counts.midfoot / total) * 100);
  const forefootPct = Math.max(0, 100 - heelPct - midfootPct);

  let dominant = 'midfoot';
  if (heelPct >= midfootPct && heelPct >= forefootPct) dominant = 'heel';
  else if (forefootPct >= midfootPct && forefootPct >= heelPct) dominant = 'forefoot';

  return { heel: heelPct, midfoot: midfootPct, forefoot: forefootPct, dominant };
}

