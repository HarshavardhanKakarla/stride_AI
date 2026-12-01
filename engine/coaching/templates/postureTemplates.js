/**
 * @fileoverview Posture feedback templates for the Coaching Engine.
 */

export const POSTURE_TEMPLATES = Object.freeze({
  HEAD_FORWARD: {
    id: 'posture_head_forward',
    category: 'posture',
    title: 'Forward Head Posture',
    message: (deg) =>
      `Head alignment averaged ${deg.toFixed(1)}° ahead of your shoulders (ideal ≤ 6°). Keeping your gaze 10–15m ahead reduces cervical strain and opens your airway.`,
    drill: 'Tall-Crown Running Cue: Imagine a string gently lifting the crown of your head during easy miles.',
  },
  HEAD_GOOD: {
    id: 'posture_head_good',
    category: 'posture',
    title: 'Neutral Head Alignment',
    message: (deg) => `Excellent head alignment (${deg.toFixed(1)}°). Your cervical spine stays stacked over your torso.`,
    drill: null,
  },
  TORSO_EXCESSIVE_LEAN: {
    id: 'posture_torso_excessive',
    category: 'posture',
    title: 'Excessive Forward Torso Lean',
    message: (deg) =>
      `Torso lean averaged ${deg.toFixed(1)}° (recommended 5°–15°). Bending from the waist rather than the ankles restricts hip extension and increases lower-back load.`,
    drill: 'Wall Ankle Lean: Lean forward from the ankles (not the waist) against a wall for 3×30s.',
  },
  TORSO_UPRIGHT: {
    id: 'posture_torso_upright',
    category: 'posture',
    title: 'Overly Upright Torso',
    message: (deg) =>
      `Torso lean is ${deg.toFixed(1)}° (below 5°). A slight 5°–12° forward lean from the ankles harnesses gravity for forward propulsion.`,
    drill: 'Falling-Start Drills: 4×20m falling starts from standing to feel ankle-driven lean.',
  },
  TORSO_GOOD: {
    id: 'posture_torso_good',
    category: 'posture',
    title: 'Optimal Torso Lean',
    message: (deg) => `Strong torso stability and forward lean (${deg.toFixed(1)}°) within the 5°–15° efficiency window.`,
    drill: null,
  },
  SHOULDER_TILT: {
    id: 'posture_shoulder_tilt',
    category: 'posture',
    title: 'Shoulder Tilt Asymmetry',
    message: (deg) => `Shoulder line tilted by ${deg.toFixed(1)}° on average. Relax your upper traps and keep arms swinging symmetrically.`,
    drill: 'Shoulder Drop Reset: Shrug and drop shoulders every kilometer during easy runs.',
  },
  SPINE_DEVIATION: {
    id: 'posture_spine_dev',
    category: 'posture',
    title: 'Lateral Spine Sway',
    message: (deg) => `Lateral spine deviation of ${deg.toFixed(1)}° detected. Strengthening deep core stabilizers will reduce side-to-side energy leaks.`,
    drill: 'Pallof Press: 3×12 per side to build anti-lateral-flexion core control.',
  },
  SPINE_GOOD: {
    id: 'posture_spine_good',
    category: 'posture',
    title: 'Aligned Spine',
    message: () => 'Consistent vertical spine alignment observed throughout the gait cycle.',
    drill: null,
  },
});

