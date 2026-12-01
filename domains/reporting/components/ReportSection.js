/**
 * @fileoverview Reusable report section card.
 */

import React from 'react';
import { Card, Text, useTheme } from '../../../platform/design';

export function ReportSection({ title, children }) {
  const { spacing } = useTheme();
  return (
    <Card>
      <Text variant="h4" style={{ marginBottom: spacing.sm }}>
        {title}
      </Text>
      {children}
    </Card>
  );
}

export default ReportSection;

