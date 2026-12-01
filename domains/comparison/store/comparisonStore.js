/**
 * @fileoverview Zustand 5 store for side-by-side Run A vs Run B comparison state.
 */

import { create } from 'zustand';

export const useComparisonStore = create((set) => ({
  runAId: null,
  runBId: null,
  isSyncedPlaying: false,
  syncFrame: 0,

  setRunAId: (runAId) => set({ runAId }),
  setRunBId: (runBId) => set({ runBId }),
  setSyncedPlaying: (isSyncedPlaying) => set({ isSyncedPlaying }),
  setSyncFrame: (syncFrame) => set({ syncFrame }),
  reset: () =>
    set({
      runAId: null,
      runBId: null,
      isSyncedPlaying: false,
      syncFrame: 0,
    }),
}));

