/**
 * @fileoverview Corrective drill database and recommender.
 */

export const DRILL_DATABASE = Object.freeze([
  {
    id: 'high_cadence_metronome',
    name: 'High-Cadence Metronome Intervals',
    category: 'footStrike',
    sets: '4',
    reps: '2 minutes',
    description: 'Run at 178–182 spm using a metronome app to shorten stride and land under your hips.',
  },
  {
    id: 'single_leg_hip_bridge',
    name: 'Single-Leg Hip Bridge',
    category: 'stability',
    sets: '3',
    reps: '15 each side',
    description: 'Press through your heel and keep both hip bones level throughout the lift.',
  },
  {
    id: 'banded_clamshells',
    name: 'Banded Clamshells',
    category: 'stability',
    sets: '3',
    reps: '15 each side',
    description: 'Strengthen gluteus medius to prevent pelvic drop and dynamic knee valgus.',
  },
  {
    id: 'wall_ankle_lean',
    name: 'Wall Ankle Lean',
    category: 'posture',
    sets: '3',
    reps: '30 seconds',
    description: 'Practice leaning forward from the ankles while keeping a straight line from heels to head.',
  },
  {
    id: 'a_skips',
    name: 'A-Skips',
    category: 'efficiency',
    sets: '3',
    reps: '30 meters',
    description: 'Drive knee up briskly while keeping ankle dorsiflexed and striking underneath your center of mass.',
  },
  {
    id: 'pogo_hops',
    name: 'Ankle Pogo Hops',
    category: 'efficiency',
    sets: '3',
    reps: '20 seconds',
    description: 'Quick, reactive hops on the balls of your feet to build Achilles tendon stiffness and shorten GCT.',
  },
  {
    id: 'bulgarian_split_squat',
    name: 'Bulgarian Split Squats',
    category: 'symmetry',
    sets: '3',
    reps: '8 each leg',
    description: 'Build unilateral leg strength and correct left-right power imbalances.',
  },
  {
    id: 'thumb_to_hip_arm_swing',
    name: 'Thumb-to-Hip Arm Swing',
    category: 'symmetry',
    sets: '3',
    reps: '30 seconds',
    description: 'Keep elbows at 90° and swing hands from hip pocket to chest height without crossing the midline.',
  },
]);

/**
 * Matches feedback items to structured drill objects from DRILL_DATABASE.
 *
 * @param {Array<import('../../contracts/FeedbackContract').FeedbackContract>} feedbackItems
 * @returns {Array}
 */
export function recommendDrills(feedbackItems) {
  if (!Array.isArray(feedbackItems)) return [];
  const seen = new Set();
  const drills = [];

  for (const item of feedbackItems) {
    if (item.severity === 'positive') continue;
    const match = DRILL_DATABASE.find((d) => d.category === item.category && !seen.has(d.id));
    if (match) {
      seen.add(match.id);
      drills.push({ ...match, targetFeedbackId: item.id });
    }
  }

  return drills;
}

