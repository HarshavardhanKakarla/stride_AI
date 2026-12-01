/**
 * @fileoverview Pure geometric joint angle calculations using 3D/2D vector math.
 * Zero React or native dependencies.
 */

import { LandmarkIndex } from '../../contracts/LandmarkContract';

/**
 * Computes the angle (in degrees, 0-180) at vertex B formed by vectors BA and BC
 * using the law of cosines / dot product.
 *
 * @param {{x:number, y:number, z?:number}} pointA
 * @param {{x:number, y:number, z?:number}} pointB Vertex joint
 * @param {{x:number, y:number, z?:number}} pointC
 * @param {boolean} [use3D=false] Whether to include z-coordinate
 * @returns {number} Angle in degrees [0, 180]
 */
export function calculateAngle(pointA, pointB, pointC, use3D = false) {
  if (!pointA || !pointB || !pointC) return 0;

  const bax = pointA.x - pointB.x;
  const bay = pointA.y - pointB.y;
  const baz = use3D ? (pointA.z || 0) - (pointB.z || 0) : 0;

  const bcx = pointC.x - pointB.x;
  const bcy = pointC.y - pointB.y;
  const bcz = use3D ? (pointC.z || 0) - (pointB.z || 0) : 0;

  const magBA = Math.sqrt(bax * bax + bay * bay + baz * baz);
  const magBC = Math.sqrt(bcx * bcx + bcy * bcy + bcz * bcz);

  if (magBA < 1e-7 || magBC < 1e-7) return 0;

  const dot = bax * bcx + bay * bcy + baz * bcz;
  const cosTheta = Math.max(-1, Math.min(1, dot / (magBA * magBC)));
  return (Math.acos(cosTheta) * 180) / Math.PI;
}

/**
 * Computes knee flexion angle (0° = straight leg, larger = more bent).
 * Uses supplementary angle (180 - interior hip-knee-ankle angle).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @param {'left'|'right'} [side='left']
 * @returns {number} Knee flexion in degrees
 */
export function getKneeFlexion(landmarks, side = 'left') {
  const hipIdx = side === 'left' ? LandmarkIndex.LEFT_HIP : LandmarkIndex.RIGHT_HIP;
  const kneeIdx = side === 'left' ? LandmarkIndex.LEFT_KNEE : LandmarkIndex.RIGHT_KNEE;
  const ankleIdx = side === 'left' ? LandmarkIndex.LEFT_ANKLE : LandmarkIndex.RIGHT_ANKLE;

  const interior = calculateAngle(landmarks[hipIdx], landmarks[kneeIdx], landmarks[ankleIdx]);
  return Math.max(0, Math.round((180 - interior) * 10) / 10);
}

/**
 * Computes hip extension angle (interior angle shoulder-hip-knee; 160-175° at toe-off).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @param {'left'|'right'} [side='left']
 * @returns {number} Hip extension in degrees
 */
export function getHipExtension(landmarks, side = 'left') {
  const shoulderIdx = side === 'left' ? LandmarkIndex.LEFT_SHOULDER : LandmarkIndex.RIGHT_SHOULDER;
  const hipIdx = side === 'left' ? LandmarkIndex.LEFT_HIP : LandmarkIndex.RIGHT_HIP;
  const kneeIdx = side === 'left' ? LandmarkIndex.LEFT_KNEE : LandmarkIndex.RIGHT_KNEE;

  return Math.round(calculateAngle(landmarks[shoulderIdx], landmarks[hipIdx], landmarks[kneeIdx]) * 10) / 10;
}

/**
 * Computes ankle dorsiflexion angle (knee-ankle-foot_index).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @param {'left'|'right'} [side='left']
 * @returns {number} Ankle angle in degrees
 */
export function getAnkleDorsiflexion(landmarks, side = 'left') {
  const kneeIdx = side === 'left' ? LandmarkIndex.LEFT_KNEE : LandmarkIndex.RIGHT_KNEE;
  const ankleIdx = side === 'left' ? LandmarkIndex.LEFT_ANKLE : LandmarkIndex.RIGHT_ANKLE;
  const footIdx = side === 'left' ? LandmarkIndex.LEFT_FOOT_INDEX : LandmarkIndex.RIGHT_FOOT_INDEX;

  return Math.round(calculateAngle(landmarks[kneeIdx], landmarks[ankleIdx], landmarks[footIdx]) * 10) / 10;
}

/**
 * Computes forward torso lean relative to vertical (degrees).
 * Positive = leaning forward (assuming runner faces right or using magnitude).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {number} Torso lean in degrees
 */
export function getTorsoLean(landmarks) {
  const ls = landmarks[LandmarkIndex.LEFT_SHOULDER];
  const rs = landmarks[LandmarkIndex.RIGHT_SHOULDER];
  const lh = landmarks[LandmarkIndex.LEFT_HIP];
  const rh = landmarks[LandmarkIndex.RIGHT_HIP];

  if (!ls || !rs || !lh || !rh) return 0;

  const midShoulder = { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2 };
  const midHip = { x: (lh.x + rh.x) / 2, y: (lh.y + rh.y) / 2 };

  // Vertical reference point directly above midHip (y decreases upward in image coords)
  const dx = Math.abs(midShoulder.x - midHip.x);
  const dy = Math.abs(midHip.y - midShoulder.y);
  if (dy < 1e-6) return 90;

  return Math.round(((Math.atan2(dx, dy) * 180) / Math.PI) * 10) / 10;
}

/**
 * Computes head alignment angle (ear-to-shoulder deviation from vertical).
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {number} Head alignment deviation in degrees
 */
export function getHeadAlignment(landmarks) {
  const le = landmarks[LandmarkIndex.LEFT_EAR];
  const re = landmarks[LandmarkIndex.RIGHT_EAR];
  const ls = landmarks[LandmarkIndex.LEFT_SHOULDER];
  const rs = landmarks[LandmarkIndex.RIGHT_SHOULDER];

  if (!le || !re || !ls || !rs) return 0;

  const midEar = { x: (le.x + re.x) / 2, y: (le.y + re.y) / 2 };
  const midShoulder = { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2 };

  const dx = Math.abs(midEar.x - midShoulder.x);
  const dy = Math.abs(midShoulder.y - midEar.y);
  if (dy < 1e-6) return 0;

  return Math.round(((Math.atan2(dx, dy) * 180) / Math.PI) * 10) / 10;
}

/**
 * Computes shoulder-elbow-hip angle for arm swing mechanics.
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @param {'left'|'right'} [side='left']
 * @returns {number} Shoulder angle in degrees
 */
export function getShoulderAngle(landmarks, side = 'left') {
  const hipIdx = side === 'left' ? LandmarkIndex.LEFT_HIP : LandmarkIndex.RIGHT_HIP;
  const shoulderIdx = side === 'left' ? LandmarkIndex.LEFT_SHOULDER : LandmarkIndex.RIGHT_SHOULDER;
  const elbowIdx = side === 'left' ? LandmarkIndex.LEFT_ELBOW : LandmarkIndex.RIGHT_ELBOW;

  return Math.round(calculateAngle(landmarks[hipIdx], landmarks[shoulderIdx], landmarks[elbowIdx]) * 10) / 10;
}

/**
 * Computes all primary joint angles for a single landmark frame.
 *
 * @param {Array<import('../../contracts/LandmarkContract').LandmarkPoint>} landmarks
 * @returns {object} Map of joint angle measurements
 */
export function calculateAllJointAngles(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 33) {
    return {
      kneeFlexionLeft: 0,
      kneeFlexionRight: 0,
      hipExtensionLeft: 0,
      hipExtensionRight: 0,
      ankleDorsiflexionLeft: 0,
      ankleDorsiflexionRight: 0,
      torsoLean: 0,
      headAlignment: 0,
      shoulderAngleLeft: 0,
      shoulderAngleRight: 0,
    };
  }

  return {
    kneeFlexionLeft: getKneeFlexion(landmarks, 'left'),
    kneeFlexionRight: getKneeFlexion(landmarks, 'right'),
    hipExtensionLeft: getHipExtension(landmarks, 'left'),
    hipExtensionRight: getHipExtension(landmarks, 'right'),
    ankleDorsiflexionLeft: getAnkleDorsiflexion(landmarks, 'left'),
    ankleDorsiflexionRight: getAnkleDorsiflexion(landmarks, 'right'),
    torsoLean: getTorsoLean(landmarks),
    headAlignment: getHeadAlignment(landmarks),
    shoulderAngleLeft: getShoulderAngle(landmarks, 'left'),
    shoulderAngleRight: getShoulderAngle(landmarks, 'right'),
  };
}

