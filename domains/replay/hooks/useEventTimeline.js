/**
 * @fileoverview Maps biomechanical gait events to normalized timeline positions [0, 1].
 */

import { useMemo } from 'react';

export function useEventTimeline(events = [], totalFrames = 1) {
  return useMemo(() => {
    const denom = Math.max(1, totalFrames - 1);
    return (events || []).map((evt) => ({
      ...evt,
      position: Math.max(0, Math.min(1, (evt.frameIndex || 0) / denom)),
    }));
  }, [events, totalFrames]);
}

