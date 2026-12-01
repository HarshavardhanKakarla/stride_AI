/**
 * @fileoverview Stability feedback templates (pelvic drop, knee valgus, hip stability).
 */

export const STABILITY_TEMPLATES = Object.freeze({
  PELVIC_DROP_MILD: {
    id: 'stability_pelvic_drop_mild',
    category: 'stability',
    title: 'Mild Pelvic Drop Detected',
    message: (deg, side) =>
      `Evidence of ${deg.toFixed(1)}° pelvic drop during ${side} stance phase (ideal < 5°). Strengthening the stance-side gluteus medius improves hip control.`,
    drill: 'Single-Leg Hip Bridge: 3 sets of 15 reps per side, keeping pelvis level.',
  },
  PELVIC_DROP_SEVERE: {
    id: 'stability_pelvic_drop_severe',
    category: 'stability',
    title: 'Significant Pelvic Drop',
    message: (deg, side) =>
      `Marked pelvic drop of ${deg.toFixed(1)}° on ${side} stance. Excessive contralateral hip drop is associated with IT band irritation and patellofemoral overload.`,
    drill: 'Banded Lateral Monster Walks & Single-Leg Step-Downs: 3×12 per side, 3×/week.',
  },
  PELVIC_GOOD: {
    id: 'stability_pelvic_good',
    category: 'stability',
    title: 'Solid Pelvic Stability',
    message: (deg) => `Pelvic drop remained well controlled at ${deg.toFixed(1)}°, indicating strong hip abductor engagement.`,
    drill: null,
  },
  VALGUS_MILD: {
    id: 'stability_valgus_mild',
    category: 'stability',
    title: 'Mild Dynamic Knee Valgus',
    message: (deg) => `Medial knee collapse of ${deg.toFixed(1)}° observed during loading. Focus on tracking the knee over the second toe.`,
    drill: 'Single-Leg Squat to Box: 3×10 reps with mirror feedback for knee alignment.',
  },
  VALGUS_SEVERE: {
    id: 'stability_valgus_severe',
    category: 'stability',
    title: 'Excessive Dynamic Knee Valgus',
    message: (deg) => `Dynamic knee valgus reached ${deg.toFixed(1)}°, placing elevated stress on the medial knee and patellar tendon.`,
    drill: 'Clamshells + Split Squats: 3×15 banded clamshells before every run.',
  },
  PELVIC_ROTATION: {
    id: 'stability_pelvic_rot',
    category: 'stability',
    title: 'Elevated Pelvic Rotation',
    message: (deg) => `Transverse pelvic rotation peaked at ${deg.toFixed(1)}°. Improved thoracic-pelvic dissociation will smooth your stride.`,
    drill: 'Dead Bugs: 3×10 slow reps focusing on ribcage-to-pelvis stability.',
  },
  SHOULDER_STABILITY_LOW: {
    id: 'stability_shoulder_low',
    category: 'stability',
    title: 'Upper Body Sway',
    message: () => 'Excessive shoulder oscillation detected. Keep elbows bent near 90° and drive arms front-to-back.',
    drill: 'Seated Arm Swing Drill: 3×30s at race cadence.',
  },
  STABILITY_STRONG: {
    id: 'stability_strong',
    category: 'stability',
    title: 'Strong Core & Hip Control',
    message: () => 'Great trunk and pelvic stability maintained across stance transitions.',
    drill: null,
  },
});

