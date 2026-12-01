/**
 * @fileoverview Zustand 5 store for AI coaching feedback items and filters.
 */

import { create } from 'zustand';

export const useCoachingStore = create((set) => ({
  feedback: [],
  selectedCategory: 'all',

  setFeedback: (feedback) => set({ feedback: Array.isArray(feedback) ? feedback : [] }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  reset: () => set({ feedback: [], selectedCategory: 'all' }),
}));

