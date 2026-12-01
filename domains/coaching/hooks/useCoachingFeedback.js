/**
 * @fileoverview Hook to load, filter, and extract corrective drills from coaching feedback.
 */

import { useMemo } from 'react';
import { useCoachingStore } from '../store/coachingStore';
import { recommendDrills } from '../../../engine/coaching/drillRecommender';

export function useCoachingFeedback(overrideFeedback = null) {
  const storeFeedback = useCoachingStore((s) => s.feedback);
  const selectedCategory = useCoachingStore((s) => s.selectedCategory);
  const setSelectedCategory = useCoachingStore((s) => s.setSelectedCategory);

  const items = overrideFeedback || storeFeedback;

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return items;
    return items.filter((f) => f.category === selectedCategory);
  }, [items, selectedCategory]);

  const drills = useMemo(() => recommendDrills(items), [items]);

  return {
    feedback: filtered,
    allFeedback: items,
    drills,
    selectedCategory,
    setSelectedCategory,
  };
}

