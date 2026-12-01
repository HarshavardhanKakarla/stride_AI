/**
 * @fileoverview Deterministic, explainable rule-based AI coaching engine.
 */

import { POSTURE_TEMPLATES } from './templates/postureTemplates';
import { STABILITY_TEMPLATES } from './templates/stabilityTemplates';
import { SYMMETRY_TEMPLATES } from './templates/symmetryTemplates';
import { FOOT_STRIKE_TEMPLATES } from './templates/footStrikeTemplates';
import { EFFICIENCY_TEMPLATES } from './templates/efficiencyTemplates';
import { prioritizeFeedback, getTopFeedback } from './prioritizer';
import { linkFeedbackToFrames } from './evidenceLinker';

/**
 * Evaluates biomechanics analysis + scores against expert rules to generate explainable coaching feedback.
 *
 * @param {object} analysisResult
 * @param {object} [scores]
 * @returns {Array<import('../../contracts/FeedbackContract').FeedbackContract>}
 */
export function generateFeedback(analysisResult, scores = null) {
  if (!analysisResult || typeof analysisResult !== 'object') return [];

  const items = [];
  const posture = analysisResult.posture || {};
  const gait = analysisResult.gait || {};
  const symmetry = analysisResult.symmetry || {};
  const footStrike = analysisResult.footStrike || {};
  const armMechanics = analysisResult.armMechanics || {};
  const kneeTracking = analysisResult.kneeTracking || {};

  // 1. Overstriding
  if (footStrike.overstriding) {
    const distCm = Math.round((footStrike.overstrideDistance || 0.1) * 175);
    const isCritical = footStrike.overstrideSeverity === 'severe' || (footStrike.overstrideDistance || 0) > 0.15;
    const tpl = isCritical ? FOOT_STRIKE_TEMPLATES.OVERSTRIDE_CRITICAL : FOOT_STRIKE_TEMPLATES.OVERSTRIDE_WARNING;
    items.push({
      id: tpl.id,
      category: tpl.category,
      severity: isCritical ? 'critical' : 'warning',
      title: tpl.title,
      message: tpl.message(distCm),
      evidence: `Foot landed ~${distCm}cm ahead of CoM (frame ${footStrike.worstOverstrideFrame ?? 0})`,
      frameIndex: footStrike.worstOverstrideFrame ?? null,
      drill: tpl.drill,
    });
  } else if (analysisResult.cameraAngle === 'side') {
    const tpl = FOOT_STRIKE_TEMPLATES.NO_OVERSTRIDE;
    items.push({
      id: tpl.id,
      category: tpl.category,
      severity: 'positive',
      title: tpl.title,
      message: tpl.message(),
      evidence: 'Landing position within optimal CoM window',
      frameIndex: null,
      drill: null,
    });
  }

  // 2. Foot Strike Pattern
  if (footStrike.dominant === 'heel' && (footStrike.heel || 0) >= 60) {
    const tpl = FOOT_STRIKE_TEMPLATES.HEEL_STRIKE_HIGH;
    items.push({
      id: tpl.id,
      category: tpl.category,
      severity: 'info',
      title: tpl.title,
      message: tpl.message(footStrike.heel),
      evidence: `Foot strike distribution: ${footStrike.heel}% heel`,
      frameIndex: null,
      drill: tpl.drill,
    });
  } else if (footStrike.dominant === 'midfoot') {
    const tpl = FOOT_STRIKE_TEMPLATES.MIDFOOT_OPTIMAL;
    items.push({
      id: tpl.id,
      category: tpl.category,
      severity: 'positive',
      title: tpl.title,
      message: tpl.message(footStrike.midfoot || 100),
      evidence: `Foot strike distribution: ${footStrike.midfoot || 100}% midfoot`,
      frameIndex: null,
      drill: null,
    });
  }

  // 3. Cadence
  if (typeof gait.cadence === 'number' && gait.cadence > 0) {
    if (gait.cadence < 168) {
      const tpl = EFFICIENCY_TEMPLATES.CADENCE_LOW;
      items.push({
        id: tpl.id,
        category: tpl.category,
        severity: gait.cadence < 158 ? 'warning' : 'info',
        title: tpl.title,
        message: tpl.message(gait.cadence),
        evidence: `Measured cadence: ${gait.cadence} spm (ideal 170–185 spm)`,
        frameIndex: null,
        drill: tpl.drill,
      });
    } else if (gait.cadence >= 170 && gait.cadence <= 190) {
      const tpl = EFFICIENCY_TEMPLATES.CADENCE_OPTIMAL;
      items.push({
        id: tpl.id,
        category: tpl.category,
        severity: 'positive',
        title: tpl.title,
        message: tpl.message(gait.cadence),
        evidence: `Measured cadence: ${gait.cadence} spm`,
        frameIndex: null,
        drill: null,
      });
    }
  }

  // 4. Vertical Oscillation & GCT
  if (typeof gait.verticalOscillation === 'number' && gait.verticalOscillation > 9.0) {
    const tpl = EFFICIENCY_TEMPLATES.VERTICAL_OSC_HIGH;
    items.push({
      id: tpl.id,
      category: tpl.category,
      severity: 'warning',
      title: tpl.title,
      message: tpl.message(gait.verticalOscillation),
      evidence: `Vertical oscillation: ${gait.verticalOscillation.toFixed(1)} cm`,
      frameIndex: null,
      drill: tpl.drill,
    });
  }

  if (typeof gait.groundContactTime === 'number' && gait.groundContactTime > 280) {
    const tpl = EFFICIENCY_TEMPLATES.GCT_HIGH;
    items.push({
      id: tpl.id,
      category: tpl.category,
      severity: 'info',
      title: tpl.title,
      message: tpl.message(gait.groundContactTime),
      evidence: `Ground contact time: ${gait.groundContactTime} ms`,
      frameIndex: null,
      drill: tpl.drill,
    });
  }

  // 5. Torso & Head Posture
  if (typeof posture.torsoLean === 'number') {
    if (posture.torsoLean > 16) {
      const tpl = POSTURE_TEMPLATES.TORSO_EXCESSIVE_LEAN;
      items.push({
        id: tpl.id,
        category: tpl.category,
        severity: 'warning',
        title: tpl.title,
        message: tpl.message(posture.torsoLean),
        evidence: `Average torso lean: ${posture.torsoLean.toFixed(1)}°`,
        frameIndex: null,
        drill: tpl.drill,
      });
    } else if (posture.torsoLean >= 5 && posture.torsoLean <= 15) {
      const tpl = POSTURE_TEMPLATES.TORSO_GOOD;
      items.push({
        id: tpl.id,
        category: tpl.category,
        severity: 'positive',
        title: tpl.title,
        message: tpl.message(posture.torsoLean),
        evidence: `Average torso lean: ${posture.torsoLean.toFixed(1)}°`,
        frameIndex: null,
        drill: null,
      });
    }
  }

  if (typeof posture.headAlignment === 'number' && posture.headAlignment > 7) {
    const tpl = POSTURE_TEMPLATES.HEAD_FORWARD;
    items.push({
      id: tpl.id,
      category: tpl.category,
      severity: 'info',
      title: tpl.title,
      message: tpl.message(posture.headAlignment),
      evidence: `Head alignment deviation: ${posture.headAlignment.toFixed(1)}°`,
      frameIndex: null,
      drill: tpl.drill,
    });
  }

  // 6. Pelvic Drop & Dynamic Valgus
  if (typeof posture.pelvicDrop === 'number') {
    if (posture.pelvicDrop > 5) {
      const isSevere = posture.pelvicDrop > 10;
      const tpl = isSevere ? STABILITY_TEMPLATES.PELVIC_DROP_SEVERE : STABILITY_TEMPLATES.PELVIC_DROP_MILD;
      items.push({
        id: tpl.id,
        category: tpl.category,
        severity: isSevere ? 'critical' : 'warning',
        title: tpl.title,
        message: tpl.message(posture.pelvicDrop, posture.pelvicDropSide || 'left'),
        evidence: `Max pelvic drop: ${posture.pelvicDrop.toFixed(1)}° (${posture.pelvicDropSide || 'left'} stance)`,
        frameIndex: posture.pelvicDropFrame ?? null,
        drill: tpl.drill,
      });
    } else {
      const tpl = STABILITY_TEMPLATES.PELVIC_GOOD;
      items.push({
        id: tpl.id,
        category: tpl.category,
        severity: 'positive',
        title: tpl.title,
        message: tpl.message(posture.pelvicDrop),
        evidence: `Max pelvic drop: ${posture.pelvicDrop.toFixed(1)}°`,
        frameIndex: null,
        drill: null,
      });
    }
  }

  if (typeof kneeTracking.maxValgusDeg === 'number' && kneeTracking.maxValgusDeg > 7) {
    const isSevere = kneeTracking.maxValgusDeg > 13;
    const tpl = isSevere ? STABILITY_TEMPLATES.VALGUS_SEVERE : STABILITY_TEMPLATES.VALGUS_MILD;
    items.push({
      id: tpl.id,
      category: tpl.category,
      severity: isSevere ? 'critical' : 'warning',
      title: tpl.title,
      message: tpl.message(kneeTracking.maxValgusDeg),
      evidence: `Peak frontal knee deviation: ${kneeTracking.maxValgusDeg.toFixed(1)}°`,
      frameIndex: null,
      drill: tpl.drill,
    });
  }

  // 7. Arm Crossover & Symmetry
  if (armMechanics.crossoverDetected) {
    const tpl = SYMMETRY_TEMPLATES.ARM_CROSSOVER;
    items.push({
      id: tpl.id,
      category: tpl.category,
      severity: 'warning',
      title: tpl.title,
      message: tpl.message(armMechanics.crossoverSide),
      evidence: `${armMechanics.crossoverCount} crossover frames detected`,
      frameIndex: null,
      drill: tpl.drill,
    });
  }

  if (typeof symmetry.overallSymmetry === 'number') {
    if (symmetry.overallSymmetry >= 90) {
      const tpl = SYMMETRY_TEMPLATES.SYMMETRY_EXCELLENT;
      items.push({
        id: tpl.id,
        category: tpl.category,
        severity: 'positive',
        title: tpl.title,
        message: tpl.message(symmetry.overallSymmetry),
        evidence: `Overall symmetry: ${symmetry.overallSymmetry}%`,
        frameIndex: null,
        drill: null,
      });
    } else if (symmetry.overallSymmetry < 82) {
      const tpl = SYMMETRY_TEMPLATES.LEG_ASYMMETRY;
      items.push({
        id: tpl.id,
        category: tpl.category,
        severity: 'warning',
        title: tpl.title,
        message: tpl.message(100 - symmetry.overallSymmetry),
        evidence: `Overall symmetry: ${symmetry.overallSymmetry}%`,
        frameIndex: null,
        drill: tpl.drill,
      });
    }
  }

  // Fallback positive note if overall score is strong and few items
  if (items.length === 0 && scores?.overall >= 75) {
    const tpl = STABILITY_TEMPLATES.STABILITY_STRONG;
    items.push({
      id: tpl.id,
      category: tpl.category,
      severity: 'positive',
      title: tpl.title,
      message: tpl.message(),
      evidence: `Overall score: ${scores.overall}`,
      frameIndex: null,
      drill: null,
    });
  }

  const linked = linkFeedbackToFrames(items, analysisResult.events || []);
  const sorted = prioritizeFeedback(linked);
  return getTopFeedback(sorted, 10);
}

