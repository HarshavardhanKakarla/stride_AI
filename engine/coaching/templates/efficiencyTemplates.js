/**
 * @fileoverview Running efficiency feedback templates (cadence, vertical oscillation, GCT, knee drive).
 */

export const EFFICIENCY_TEMPLATES = Object.freeze({
  CADENCE_LOW: {
    id: 'eff_cadence_low',
    category: 'efficiency',
    title: 'Low Cadence May Contribute to Overstriding',
    message: (cadence) =>
      `Cadence measured at ${cadence} spm (recommended 170–185 spm). A slightly quicker turnover typically reduces overstriding and impact shock.`,
    drill: 'Metronome Progression: Increase cadence by 5% (e.g., +6–8 spm) during 3-minute blocks.',
  },
  CADENCE_OPTIMAL: {
    id: 'eff_cadence_optimal',
    category: 'efficiency',
    title: 'Optimal Cadence',
    message: (cadence) => `Cadence of ${cadence} spm sits squarely in the 170–185 spm efficiency zone.`,
    drill: null,
  },
  VERTICAL_OSC_HIGH: {
    id: 'eff_vo_high',
    category: 'efficiency',
    title: 'Elevated Vertical Oscillation',
    message: (vo) =>
      `Vertical oscillation measured ${vo.toFixed(1)} cm (ideal 5–8.5 cm). Reducing unnecessary vertical bounce channels more energy into forward motion.`,
    drill: 'Low-Ceiling Visualization + Quick Turnover Strides: 4×60m.',
  },
  GCT_HIGH: {
    id: 'eff_gct_high',
    category: 'efficiency',
    title: 'Extended Ground Contact Time',
    message: (gct) =>
      `Ground contact time averaged ${gct} ms (target 180–270 ms). Building lower-leg stiffness will improve elastic energy return.`,
    drill: 'Pogo Hops: 3×20s light, springy ankle hops.',
  },
  KNEE_DRIVE_LOW: {
    id: 'eff_knee_drive_low',
    category: 'efficiency',
    title: 'Limited Knee Drive',
    message: (deg) => `Peak knee flexion/drive reached ${deg.toFixed(1)}° (recommended 60°–85°). Stronger hip flexor drive opens stride length naturally.`,
    drill: 'High-Knee March & A-Skips: 3×30m.',
  },
  HIP_EXTENSION_LOW: {
    id: 'eff_hip_ext_low',
    category: 'efficiency',
    title: 'Restricted Hip Extension',
    message: (deg) => `Hip extension peaked at ${deg.toFixed(1)}° (ideal 160°–175°). Tight hip flexors can limit your push-off power.`,
    drill: 'Half-Kneeling Hip Flexor Stretch: 2×45s per side after runs.',
  },
});

