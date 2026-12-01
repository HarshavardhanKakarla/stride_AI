/**
 * @fileoverview Selector hooks for reading computed biomechanics metrics.
 */

import { useMemo } from 'react';
import { useBiomechanicsStore } from '../store/biomechanicsStore';
import { SIDE_VIEW_METRICS } from '../constants/sideViewMetrics';
import { FRONT_VIEW_METRICS } from '../constants/frontViewMetrics';
import { REAR_VIEW_METRICS } from '../constants/rearViewMetrics';

function getByPath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
}

export function useMetrics(overrideResult = null) {
  const storeResult = useBiomechanicsStore((s) => s.analysisResult);
  const analysis = overrideResult || storeResult;

  return useMemo(() => {
    if (!analysis) return [];
    const angle = analysis.cameraAngle || 'side';
    const defs =
      angle === 'front'
        ? FRONT_VIEW_METRICS
        : angle === 'rear'
        ? REAR_VIEW_METRICS
        : SIDE_VIEW_METRICS;

    return defs.map((def) => ({
      ...def,
      value: getByPath(analysis, def.path),
    }));
  }, [analysis]);
}

