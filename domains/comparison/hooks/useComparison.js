/**
 * @fileoverview Hook to load Run A and Run B from SQLite and compute metric/score deltas.
 */

import { useEffect, useState, useMemo } from 'react';
import { getRunById } from '../../../platform/database/repositories/runRepository';
import { getAnalysisByRunId } from '../../../platform/database/repositories/analysisRepository';

export function useComparison(runAId, runBId) {
  const [dataA, setDataA] = useState(null);
  const [dataB, setDataB] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!runAId || !runBId) return;
      setIsLoading(true);
      try {
        const [runA, analysisA, runB, analysisB] = await Promise.all([
          getRunById(runAId),
          getAnalysisByRunId(runAId),
          getRunById(runBId),
          getAnalysisByRunId(runBId),
        ]);
        if (active) {
          setDataA({ run: runA, analysis: analysisA });
          setDataB({ run: runB, analysis: analysisB });
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [runAId, runBId]);

  const deltas = useMemo(() => {
    const scoreA = dataA?.run?.overallScore ?? 0;
    const scoreB = dataB?.run?.overallScore ?? 0;
    const metricsA = dataA?.analysis?.metrics || {};
    const metricsB = dataB?.analysis?.metrics || {};

    return {
      scoreDiff: scoreB - scoreA,
      cadenceDiff: (metricsB.gait?.cadence ?? 0) - (metricsA.gait?.cadence ?? 0),
      symmetryDiff: (metricsB.symmetry?.overallSymmetry ?? 0) - (metricsA.symmetry?.overallSymmetry ?? 0),
    };
  }, [dataA, dataB]);

  return { dataA, dataB, deltas, isLoading };
}

