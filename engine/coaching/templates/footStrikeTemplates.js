/**
 * @fileoverview Foot strike and overstriding feedback templates.
 */

export const FOOT_STRIKE_TEMPLATES = Object.freeze({
  OVERSTRIDE_WARNING: {
    id: 'foot_overstride_warning',
    category: 'footStrike',
    title: 'Overstriding Detected',
    message: (distCm) =>
      `Your foot is landing ~${distCm}cm ahead of your center of mass. Landing in front of your hips increases braking forces and tibial/knee stress.`,
    drill: 'High-Cadence Metronome Drill: Run 4×2 min at +5–7% above your current cadence.',
  },
  OVERSTRIDE_CRITICAL: {
    id: 'foot_overstride_critical',
    category: 'footStrike',
    title: 'Significant Overstriding',
    message: (distCm) =>
      `Substantial overstriding (~${distCm}cm ahead of CoM) detected. Increasing step rate and allowing your knee to stay softly bent at contact will sharply reduce braking impulse.`,
    drill: 'A-Skips & Quick-Feet Drills: 3×30m before runs to cue under-hip foot strike.',
  },
  HEEL_STRIKE_HIGH: {
    id: 'foot_heel_strike',
    category: 'footStrike',
    title: 'Predominant Heel Strike',
    message: (pct) =>
      `${pct}% of contacts were heel strikes. Heel striking is fine if close to your CoM, but paired with low cadence it can elevate knee joint loading.`,
    drill: 'Barefoot Grass Strides: 4×40m easy strides on soft grass to encourage midfoot landing.',
  },
  MIDFOOT_OPTIMAL: {
    id: 'foot_midfoot_optimal',
    category: 'footStrike',
    title: 'Efficient Midfoot Strike',
    message: (pct) => `${pct}% midfoot strike pattern observed, supporting smooth force absorption and elastic recoil.`,
    drill: null,
  },
  FOREFOOT_STRIKE: {
    id: 'foot_forefoot',
    category: 'footStrike',
    title: 'Forefoot Strike Pattern',
    message: (pct) => `${pct}% forefoot contacts detected. Ensure adequate calf and Achilles conditioning to handle eccentric load.`,
    drill: 'Eccentric Heel Drops: 3×15 slow reps per leg.',
  },
  NO_OVERSTRIDE: {
    id: 'foot_no_overstride',
    category: 'footStrike',
    title: 'Compact Landing Position',
    message: () => 'Foot lands cleanly beneath your center of mass, minimizing braking forces.',
    drill: null,
  },
});

