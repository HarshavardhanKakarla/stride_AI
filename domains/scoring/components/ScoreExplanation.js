/**
 * @fileoverview Plain-language explanation of the StrideAI score tier.
 */

import React from 'react';
import { Card, Text, useTheme } from '../../../platform/design';
import { getScoreLabel } from '../../../engine/scoring/normalization';

export function ScoreExplanation({ overall = 0 }) {
  const { spacing } = useTheme();
  const label = getScoreLabel(overall);

  const descriptions = {
    Excellent: 'Elite-level running mechanics with minimal injury risk factors and high mechanical efficiency.',
    Good: 'Solid running form overall. Targeted adjustments in 1–2 areas can unlock further efficiency.',
    Fair: 'Moderate mechanical deviations detected. Review the AI coaching drills to reduce tissue load.',
    'Needs Work': 'Multiple form inefficiencies observed. Prioritize cadence and hip stability drills.',
    Poor: 'Significant biomechanical compensations detected. Focus on foundational strength and form.',
  };

  return (
    <Card>
      <Text variant="h4">Score Assessment: {label}</Text>
      <Text variant="bodySmall" color="secondary" style={{ marginTop: spacing.xs }}>
        {descriptions[label]}
      </Text>
    </Card>
  );
}

export default ScoreExplanation;

