/**
 * @fileoverview Left-Right symmetry feedback templates.
 */

export const SYMMETRY_TEMPLATES = Object.freeze({
  ARM_CROSSOVER: {
    id: 'symmetry_arm_crossover',
    category: 'symmetry',
    title: 'Arm Crossover Detected',
    message: (side) =>
      `Arm crossover detected${side ? ` (${side} side)` : ''}. Hands crossing your midline create unwanted trunk rotation that wastes energy.`,
    drill: 'Thumb-to-Hip Arm Swing: Keep hands moving in parallel lanes beside your hips.',
  },
  ARM_ASYMMETRY: {
    id: 'symmetry_arm_asym',
    category: 'symmetry',
    title: 'Arm Swing Asymmetry',
    message: (pct) => `Arm swing amplitude differs by ${pct.toFixed(1)}% between left and right sides (target < 10%).`,
    drill: 'Mirror Arm-Swing Check: 2×30s focusing on equal backswing behind the hip.',
  },
  LEG_ASYMMETRY: {
    id: 'symmetry_leg_asym',
    category: 'symmetry',
    title: 'Left-Right Leg Asymmetry',
    message: (pct) => `Knee range of motion asymmetry of ${pct.toFixed(1)}% detected. Address unilateral mobility or strength gaps.`,
    drill: 'Single-Leg Bounds & Calf Raises: 3×12 per side.',
  },
  FOOT_PLACEMENT_ASYMMETRY: {
    id: 'symmetry_foot_asym',
    category: 'symmetry',
    title: 'Asymmetric Foot Placement',
    message: (pct) => `Lateral foot placement asymmetry of ${pct.toFixed(1)}% observed relative to hip midline.`,
    drill: 'Line-Running Drill: Run 3×40m straddling a painted track line.',
  },
  SYMMETRY_EXCELLENT: {
    id: 'symmetry_excellent',
    category: 'symmetry',
    title: 'Balanced Left-Right Symmetry',
    message: (score) => `Strong bilateral balance (${score}% symmetry). Both sides are contributing evenly.`,
    drill: null,
  },
  SYMMETRY_MODERATE: {
    id: 'symmetry_moderate',
    category: 'symmetry',
    title: 'Mild Bilateral Imbalance',
    message: (score) => `Overall symmetry is ${score}%. Include unilateral strength work once or twice weekly.`,
    drill: 'Bulgarian Split Squats: 3×8 per leg.',
  },
});

