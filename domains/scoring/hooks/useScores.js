/**
 * @fileoverview Hook to compute or read StrideAI scores from analysis results.
 */

import { useMemo } from 'react';
import { useScoringStore } from '../store/scoringStore';
import { scoreSideView, scoreFrontView, scoreRearView } from '../../../engine/scoring/viewScorer';
import { getScoreLabel, getScoreColor } from '../../../engine/scoring/normalization';

export function useScores(analysisResult = null) {
  const storeScores = useScoringStore((s) => s.scores);

  return useMemo(() => {
    let resolved = storeScores;
    if (!resolved && analysisResult) {
      if (analysisResult.cameraAngle === 'front') resolved = scoreFrontView(analysisResult);
      else if (analysisResult.cameraAngle === 'rear') resolved = scoreRearView(analysisResult);
      else resolved = scoreSideView(analysisResult);
    }

    if (!resolved) return null;
    return {
      ...resolved,
      label: getScoreLabel(resolved.overall),
      color: getScoreColor(resolved.overall),
    };
  }, [storeScores, analysisResult]);
}

