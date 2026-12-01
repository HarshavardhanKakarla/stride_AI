/**
 * @fileoverview Report header summary component.
 */

import React from 'react';
import { Card, Text, Badge, useTheme } from '../../../platform/design';

export function ReportHeader({ cameraAngle = 'side', overallScore = 0, dateLabel }) {
  const { spacing } = useTheme();
  return (
    <Card elevated>
      <Badge label={`${cameraAngle.toUpperCase()} VIEW REPORT`} variant="info" />
      <Text variant="h2" style={{ marginTop: spacing.sm }}>
        StrideAI Analysis Report
      </Text>
      <Text variant="bodySmall" color="secondary" style={{ marginTop: 4 }}>
        {dateLabel || new Date().toLocaleDateString()} • Overall Score: {overallScore}/100
      </Text>
    </Card>
  );
}

export default ReportHeader;

