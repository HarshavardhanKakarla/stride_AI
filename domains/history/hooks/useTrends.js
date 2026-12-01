/**
 * @fileoverview Aggregates run history into time-series datasets for Victory trend charts.
 */

import { useMemo } from 'react';
import { useHistoryStore } from '../store/historyStore';

export function useTrends() {
  const runs = useHistoryStore((s) => s.runs);

  return useMemo(() => {
    const completed = [...runs]
      .filter((r) => r.status === 'complete' && typeof r.overallScore === 'number')
      .reverse();

    const scoreTrend = completed.map((r, idx) => ({
      x: idx + 1,
      y: r.overallScore,
      label: r.title || `Run ${idx + 1}`,
    }));

    const cadenceTrend = completed.map((r, idx) => ({
      x: idx + 1,
      y: r.metadata?.cadence ?? 174,
    }));

    const symmetryTrend = completed.map((r, idx) => ({
      x: idx + 1,
      y: r.metadata?.symmetry ?? 86,
    }));

    const avgScore = completed.length
      ? Math.round(completed.reduce((s, r) => s + r.overallScore, 0) / completed.length)
      : 0;

    return {
      scoreTrend,
      cadenceTrend,
      symmetryTrend,
      totalRuns: completed.length,
      avgScore,
    };
  }, [runs]);
}

