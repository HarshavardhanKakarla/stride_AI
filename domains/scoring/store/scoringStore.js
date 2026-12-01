/**
 * @fileoverview Zustand 5 store for run scores and subscores.
 */

import { create } from 'zustand';

export const useScoringStore = create((set) => ({
  scores: null,
  setScores: (scores) => set({ scores }),
  reset: () => set({ scores: null }),
}));

