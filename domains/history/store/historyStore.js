/**
 * @fileoverview Zustand 5 store for run history list, filter, and loading state.
 */

import { create } from 'zustand';

export const useHistoryStore = create((set) => ({
  runs: [],
  filterAngle: 'all',
  isLoading: false,
  error: null,

  setRuns: (runs) => set({ runs: Array.isArray(runs) ? runs : [], isLoading: false }),
  setFilterAngle: (filterAngle) => set({ filterAngle }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
  removeRun: (runId) =>
    set((s) => ({ runs: s.runs.filter((r) => r.id !== runId) })),
}));

