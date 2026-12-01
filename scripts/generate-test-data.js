/**
 * Deterministic synthetic running biomechanics landmark generator (MediaPipe 33-landmark format).
 * Produces 90 frames (3 seconds at 30fps) per running pattern with sinusoidal gait mechanics,
 * anatomically consistent segment proportions, and seeded deterministic noise.
 */

const PATTERNS = {
  IDEAL_RUNNER: 'IDEAL_RUNNER',
  OVERSTRIDER: 'OVERSTRIDER',
  PELVIC_DROP: 'PELVIC_DROP',
  ASYMMETRIC: 'ASYMMETRIC',
  HIGH_CADENCE: 'HIGH_CADENCE',
  LOW_CADENCE: 'LOW_CADENCE',
};

const LANDMARK_INDEX = {
  NOSE: 0,
  LEFT_EYE_INNER: 1,
  LEFT_EYE: 2,
  LEFT_EYE_OUTER: 3,
  RIGHT_EYE_INNER: 4,
  RIGHT_EYE: 5,
  RIGHT_EYE_OUTER: 6,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  MOUTH_LEFT: 9,
  MOUTH_RIGHT: 10,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_PINKY: 17,
  RIGHT_PINKY: 18,
  LEFT_INDEX: 19,
  RIGHT_INDEX: 20,
  LEFT_THUMB: 21,
  RIGHT_THUMB: 22,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
};

/**
 * Deterministic Mulberry32 PRNG.
 * @param {number} seed
 * @returns {() => number}
 */
function createSeededRandom(seed = 42) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value, min = 0.01, max = 0.99) {
  return Math.max(min, Math.min(max, value));
}

function getPatternConfig(pattern) {
  const configs = {
    [PATTERNS.IDEAL_RUNNER]: {
      cadenceSpm: 180,
      torsoLeanDeg: 7,
      headForwardOffset: 0.005,
      pelvicDropAmp: 0.004,
      pelvicDropBias: 0,
      strideAmpLeft: 0.085,
      strideAmpRight: 0.085,
      kneeLiftAmpLeft: 0.065,
      kneeLiftAmpRight: 0.065,
      armSwingLeft: 0.06,
      armSwingRight: 0.06,
      verticalOscAmp: 0.014,
      overstrideOffset: 0.01,
      footStrikeAngle: 0.002, // midfoot
      noiseAmp: 0.0012,
      seed: 101,
    },
    [PATTERNS.OVERSTRIDER]: {
      cadenceSpm: 164,
      torsoLeanDeg: 2,
      headForwardOffset: 0.012,
      pelvicDropAmp: 0.006,
      pelvicDropBias: 0,
      strideAmpLeft: 0.135,
      strideAmpRight: 0.135,
      kneeLiftAmpLeft: 0.045,
      kneeLiftAmpRight: 0.045,
      armSwingLeft: 0.055,
      armSwingRight: 0.055,
      verticalOscAmp: 0.022,
      overstrideOffset: 0.085, // foot lands well ahead of hip CoM
      footStrikeAngle: 0.022, // pronounced heel strike (toe higher than heel)
      noiseAmp: 0.0014,
      seed: 202,
    },
    [PATTERNS.PELVIC_DROP]: {
      cadenceSpm: 172,
      torsoLeanDeg: 6,
      headForwardOffset: 0.01,
      pelvicDropAmp: 0.036, // strong contralateral hip drop
      pelvicDropBias: 0.028,
      strideAmpLeft: 0.08,
      strideAmpRight: 0.08,
      kneeLiftAmpLeft: 0.055,
      kneeLiftAmpRight: 0.055,
      armSwingLeft: 0.06,
      armSwingRight: 0.06,
      verticalOscAmp: 0.018,
      overstrideOffset: 0.02,
      footStrikeAngle: 0.004,
      noiseAmp: 0.0013,
      seed: 303,
    },
    [PATTERNS.ASYMMETRIC]: {
      cadenceSpm: 174,
      torsoLeanDeg: 8,
      headForwardOffset: 0.01,
      pelvicDropAmp: 0.015,
      pelvicDropBias: 0.01,
      strideAmpLeft: 0.115,
      strideAmpRight: 0.065, // large L/R stride asymmetry
      kneeLiftAmpLeft: 0.082,
      kneeLiftAmpRight: 0.042, // large L/R knee drive asymmetry
      armSwingLeft: 0.085,
      armSwingRight: 0.035, // large L/R arm swing asymmetry
      verticalOscAmp: 0.017,
      overstrideOffset: 0.02,
      footStrikeAngle: 0.005,
      noiseAmp: 0.0013,
      seed: 404,
    },
    [PATTERNS.HIGH_CADENCE]: {
      cadenceSpm: 196, // > 190 spm elite cadence
      torsoLeanDeg: 8,
      headForwardOffset: 0.004,
      pelvicDropAmp: 0.004,
      pelvicDropBias: 0,
      strideAmpLeft: 0.075,
      strideAmpRight: 0.075,
      kneeLiftAmpLeft: 0.068,
      kneeLiftAmpRight: 0.068,
      armSwingLeft: 0.055,
      armSwingRight: 0.055,
      verticalOscAmp: 0.011,
      overstrideOffset: 0.005,
      footStrikeAngle: -0.006, // slight forefoot/midfoot
      noiseAmp: 0.001,
      seed: 505,
    },
    [PATTERNS.LOW_CADENCE]: {
      cadenceSpm: 155, // beginner cadence
      torsoLeanDeg: 3,
      headForwardOffset: 0.016,
      pelvicDropAmp: 0.012,
      pelvicDropBias: 0.004,
      strideAmpLeft: 0.11,
      strideAmpRight: 0.11,
      kneeLiftAmpLeft: 0.042,
      kneeLiftAmpRight: 0.042,
      armSwingLeft: 0.05,
      armSwingRight: 0.05,
      verticalOscAmp: 0.025,
      overstrideOffset: 0.055,
      footStrikeAngle: 0.016, // heel strike
      noiseAmp: 0.0015,
      seed: 606,
    },
  };

  if (!configs[pattern]) {
    throw new Error(`Unknown running pattern: ${pattern}`);
  }
  return configs[pattern];
}

/**
 * Generates a single 33-landmark MediaPipe frame at time tSec.
 * Coordinates assume normalized [0, 1] image space with runner facing right (+x).
 */
function buildFrameLandmarks(tSec, cfg, rand) {
  const noise = () => (rand() - 0.5) * 2 * cfg.noiseAmp;
  const stepsPerSec = cfg.cadenceSpm / 60;
  // Full gait cycle (left + right step) has frequency stepsPerSec / 2
  const omega = 2 * Math.PI * (stepsPerSec / 2);
  const phaseL = omega * tSec;
  const phaseR = phaseL + Math.PI;

  // Vertical oscillation peaks twice per gait cycle (once per step)
  const comX = 0.5 + noise() * 0.5;
  const comY = 0.52 - cfg.verticalOscAmp * Math.abs(Math.sin(phaseL)) + noise() * 0.5;

  // Torso proportions: hip-to-shoulder ~ 0.22, shoulder-to-head ~ 0.10
  const torsoLength = 0.22;
  const leanRad = (cfg.torsoLeanDeg * Math.PI) / 180;
  const shoulderCenterX = comX + Math.sin(leanRad) * torsoLength;
  const shoulderCenterY = comY - Math.cos(leanRad) * torsoLength;

  // Hip drop: vertical difference between left and right hip during stance
  const pelvicTilt =
    cfg.pelvicDropAmp * Math.sin(phaseL) + (cfg.pelvicDropBias > 0 ? cfg.pelvicDropBias * Math.max(0, Math.sin(phaseL)) : 0);

  const hipWidthHalf = 0.042;
  const shoulderWidthHalf = 0.058;

  const leftHip = {
    x: clamp(comX - 0.008 + noise()),
    y: clamp(comY - pelvicTilt * 0.5 + noise()),
    z: -hipWidthHalf + noise(),
    visibility: 0.96,
  };
  const rightHip = {
    x: clamp(comX + 0.008 + noise()),
    y: clamp(comY + pelvicTilt * 0.5 + noise()),
    z: hipWidthHalf + noise(),
    visibility: 0.96,
  };

  const leftShoulder = {
    x: clamp(shoulderCenterX - 0.008 + noise()),
    y: clamp(shoulderCenterY - pelvicTilt * 0.15 + noise()),
    z: -shoulderWidthHalf + noise(),
    visibility: 0.97,
  };
  const rightShoulder = {
    x: clamp(shoulderCenterX + 0.008 + noise()),
    y: clamp(shoulderCenterY + pelvicTilt * 0.15 + noise()),
    z: shoulderWidthHalf + noise(),
    visibility: 0.97,
  };

  // Head landmarks
  const headX = shoulderCenterX + cfg.headForwardOffset + Math.sin(leanRad) * 0.08;
  const headY = shoulderCenterY - 0.095;
  const nose = {
    x: clamp(headX + 0.025 + noise()),
    y: clamp(headY + noise()),
    z: 0 + noise(),
    visibility: 0.95,
  };
  const leftEar = {
    x: clamp(headX - 0.01 + noise()),
    y: clamp(headY - 0.005 + noise()),
    z: -0.04 + noise(),
    visibility: 0.93,
  };
  const rightEar = {
    x: clamp(headX - 0.01 + noise()),
    y: clamp(headY - 0.005 + noise()),
    z: 0.04 + noise(),
    visibility: 0.93,
  };

  // Leg computation helper (thigh ~0.16, shin ~0.16)
  const buildLeg = (hip, phase, strideAmp, kneeLiftAmp, zOffset) => {
    const swing = Math.sin(phase); // +1 forward peak (IC), -1 backward peak (push-off)
    const lift = Math.max(0, Math.cos(phase)); // swing clearance
    const ankleX = clamp(
      hip.x + strideAmp * swing + (swing > 0.5 ? cfg.overstrideOffset : 0) + noise()
    );
    const groundY = 0.84;
    const ankleY = clamp(groundY - kneeLiftAmp * lift + noise());

    // Knee bends back slightly behind line from hip to ankle, more during swing
    const kneeFlexOffset = 0.045 + 0.05 * lift;
    const kneeX = clamp((hip.x + ankleX) * 0.5 + kneeFlexOffset * (1 - 0.3 * Math.max(0, swing)) + noise());
    const kneeY = clamp((hip.y + ankleY) * 0.5 - 0.02 * lift + noise());

    // Heel and toe relative to ankle
    const heel = {
      x: clamp(ankleX - 0.022 + noise()),
      y: clamp(ankleY + 0.022 + noise()),
      z: zOffset + noise(),
      visibility: 0.92,
    };
    const footIndex = {
      x: clamp(ankleX + 0.036 + noise()),
      y: clamp(ankleY + 0.022 - cfg.footStrikeAngle * Math.max(0, swing) + noise()),
      z: zOffset + noise(),
      visibility: 0.92,
    };

    const knee = { x: kneeX, y: kneeY, z: zOffset + noise(), visibility: 0.95 };
    const ankle = { x: ankleX, y: ankleY, z: zOffset + noise(), visibility: 0.94 };
    return { knee, ankle, heel, footIndex };
  };

  const leftLeg = buildLeg(leftHip, phaseL, cfg.strideAmpLeft, cfg.kneeLiftAmpLeft, -hipWidthHalf);
  const rightLeg = buildLeg(rightHip, phaseR, cfg.strideAmpRight, cfg.kneeLiftAmpRight, hipWidthHalf);

  // Arm swing is counter-phase to ipsilateral leg
  const buildArm = (shoulder, legPhase, armSwingAmp, zOffset) => {
    const armPhase = legPhase + Math.PI;
    const swing = Math.sin(armPhase);
    const elbowX = clamp(shoulder.x + armSwingAmp * swing - 0.02 + noise());
    const elbowY = clamp(shoulder.y + 0.11 - 0.015 * Math.abs(swing) + noise());
    const wristX = clamp(elbowX + 0.065 + 0.03 * swing + noise());
    const wristY = clamp(elbowY - 0.03 - 0.02 * swing + noise());
    return {
      elbow: { x: elbowX, y: elbowY, z: zOffset + noise(), visibility: 0.93 },
      wrist: { x: wristX, y: wristY, z: zOffset + noise(), visibility: 0.91 },
    };
  };

  const leftArm = buildArm(leftShoulder, phaseL, cfg.armSwingLeft, -shoulderWidthHalf);
  const rightArm = buildArm(rightShoulder, phaseR, cfg.armSwingRight, shoulderWidthHalf);

  const landmarks = new Array(33);
  landmarks[LANDMARK_INDEX.NOSE] = nose;
  landmarks[LANDMARK_INDEX.LEFT_EYE_INNER] = { ...nose, x: clamp(nose.x - 0.008), y: clamp(nose.y - 0.012), z: -0.015 };
  landmarks[LANDMARK_INDEX.LEFT_EYE] = { ...nose, x: clamp(nose.x - 0.01), y: clamp(nose.y - 0.012), z: -0.022 };
  landmarks[LANDMARK_INDEX.LEFT_EYE_OUTER] = { ...nose, x: clamp(nose.x - 0.012), y: clamp(nose.y - 0.012), z: -0.028 };
  landmarks[LANDMARK_INDEX.RIGHT_EYE_INNER] = { ...nose, x: clamp(nose.x - 0.008), y: clamp(nose.y - 0.012), z: 0.015 };
  landmarks[LANDMARK_INDEX.RIGHT_EYE] = { ...nose, x: clamp(nose.x - 0.01), y: clamp(nose.y - 0.012), z: 0.022 };
  landmarks[LANDMARK_INDEX.RIGHT_EYE_OUTER] = { ...nose, x: clamp(nose.x - 0.012), y: clamp(nose.y - 0.012), z: 0.028 };
  landmarks[LANDMARK_INDEX.LEFT_EAR] = leftEar;
  landmarks[LANDMARK_INDEX.RIGHT_EAR] = rightEar;
  landmarks[LANDMARK_INDEX.MOUTH_LEFT] = { ...nose, x: clamp(nose.x - 0.005), y: clamp(nose.y + 0.014), z: -0.012 };
  landmarks[LANDMARK_INDEX.MOUTH_RIGHT] = { ...nose, x: clamp(nose.x - 0.005), y: clamp(nose.y + 0.014), z: 0.012 };

  landmarks[LANDMARK_INDEX.LEFT_SHOULDER] = leftShoulder;
  landmarks[LANDMARK_INDEX.RIGHT_SHOULDER] = rightShoulder;
  landmarks[LANDMARK_INDEX.LEFT_ELBOW] = leftArm.elbow;
  landmarks[LANDMARK_INDEX.RIGHT_ELBOW] = rightArm.elbow;
  landmarks[LANDMARK_INDEX.LEFT_WRIST] = leftArm.wrist;
  landmarks[LANDMARK_INDEX.RIGHT_WRIST] = rightArm.wrist;

  landmarks[LANDMARK_INDEX.LEFT_PINKY] = { ...leftArm.wrist, x: clamp(leftArm.wrist.x + 0.012), y: clamp(leftArm.wrist.y + 0.008) };
  landmarks[LANDMARK_INDEX.RIGHT_PINKY] = { ...rightArm.wrist, x: clamp(rightArm.wrist.x + 0.012), y: clamp(rightArm.wrist.y + 0.008) };
  landmarks[LANDMARK_INDEX.LEFT_INDEX] = { ...leftArm.wrist, x: clamp(leftArm.wrist.x + 0.015), y: clamp(leftArm.wrist.y - 0.005) };
  landmarks[LANDMARK_INDEX.RIGHT_INDEX] = { ...rightArm.wrist, x: clamp(rightArm.wrist.x + 0.015), y: clamp(rightArm.wrist.y - 0.005) };
  landmarks[LANDMARK_INDEX.LEFT_THUMB] = { ...leftArm.wrist, x: clamp(leftArm.wrist.x + 0.008), y: clamp(leftArm.wrist.y - 0.01) };
  landmarks[LANDMARK_INDEX.RIGHT_THUMB] = { ...rightArm.wrist, x: clamp(rightArm.wrist.x + 0.008), y: clamp(rightArm.wrist.y - 0.01) };

  landmarks[LANDMARK_INDEX.LEFT_HIP] = leftHip;
  landmarks[LANDMARK_INDEX.RIGHT_HIP] = rightHip;
  landmarks[LANDMARK_INDEX.LEFT_KNEE] = leftLeg.knee;
  landmarks[LANDMARK_INDEX.RIGHT_KNEE] = rightLeg.knee;
  landmarks[LANDMARK_INDEX.LEFT_ANKLE] = leftLeg.ankle;
  landmarks[LANDMARK_INDEX.RIGHT_ANKLE] = rightLeg.ankle;
  landmarks[LANDMARK_INDEX.LEFT_HEEL] = leftLeg.heel;
  landmarks[LANDMARK_INDEX.RIGHT_HEEL] = rightLeg.heel;
  landmarks[LANDMARK_INDEX.LEFT_FOOT_INDEX] = leftLeg.footIndex;
  landmarks[LANDMARK_INDEX.RIGHT_FOOT_INDEX] = rightLeg.footIndex;

  return landmarks;
}

/**
 * Generates deterministic 90-frame (3s @ 30fps) landmark dataset for a given running pattern.
 * @param {string} pattern - One of PATTERNS keys
 * @param {{ frameCount?: number, fps?: number, seed?: number }} options
 */
function generatePatternData(pattern = PATTERNS.IDEAL_RUNNER, options = {}) {
  const cfg = getPatternConfig(pattern);
  const frameCount = options.frameCount ?? 90;
  const fps = options.fps ?? 30;
  const rand = createSeededRandom(options.seed ?? cfg.seed);

  const frames = [];
  const landmarkFrames = [];
  const timestamps = [];

  for (let i = 0; i < frameCount; i += 1) {
    const tSec = i / fps;
    const timestampMs = Math.round(tSec * 1000);
    const landmarks = buildFrameLandmarks(tSec, cfg, rand);
    timestamps.push(timestampMs);
    landmarkFrames.push(landmarks);
    frames.push({
      frameIndex: i,
      timestamp: timestampMs,
      landmarks,
    });
  }

  return {
    pattern,
    fps,
    frameCount,
    timestamps,
    frames,
    landmarkFrames,
    config: cfg,
  };
}

/**
 * Generates all 6 standard running pattern datasets.
 */
function generateAllPatterns(options = {}) {
  return Object.values(PATTERNS).reduce((acc, pattern) => {
    acc[pattern] = generatePatternData(pattern, options);
    return acc;
  }, {});
}

/**
 * Creates a clean static standing/neutral 33-landmark pose for geometric unit tests.
 */
function createNeutralLandmarks() {
  const cfg = getPatternConfig(PATTERNS.IDEAL_RUNNER);
  return buildFrameLandmarks(0, { ...cfg, noiseAmp: 0, pelvicDropAmp: 0 }, () => 0.5);
}

module.exports = {
  PATTERNS,
  LANDMARK_INDEX,
  createSeededRandom,
  getPatternConfig,
  generatePatternData,
  generateAllPatterns,
  createNeutralLandmarks,
};
