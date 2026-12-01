/**
 * @fileoverview Color-coded severity badge for coaching feedback.
 */

import React from 'react';
import { Badge } from '../../../platform/design';

export function SeverityBadge({ severity = 'info' }) {
  const map = {
    critical: { label: 'HIGH PRIORITY', variant: 'critical' },
    warning: { label: 'IMPROVE', variant: 'warning' },
    info: { label: 'TIP', variant: 'info' },
    positive: { label: 'STRENGTH', variant: 'positive' },
  };
  const cfg = map[severity] || map.info;
  return <Badge label={cfg.label} variant={cfg.variant} />;
}

export default SeverityBadge;

