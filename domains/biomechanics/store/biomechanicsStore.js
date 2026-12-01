/**
 * @fileoverview Zustand 5 store for biomechanics pipeline execution and results.
 */

import { create } from 'zustand';

export const useBiomechanicsStore = create((set) => ({
  activeRunId: null,
  status: 'idle', // 'idle' | 'processing' | 'complete' | 'error'
  progress: 0,
  currentStep: '',
  analysisResult: null,
  error: null,

  setProgress: (progress, currentStep) =>
    set({ status: 'processing', progress, currentStep }),

  setResult: (runId, analysisResult) =>
    set({
      activeRunId: runId,
      analysisResult,
      status: 'complete',
      progress: 1,
      currentStep: 'Complete',
      error: null,
    }),

  setError: (error) => set({ status: 'error', error }),

  reset: () =>
    set({
      activeRunId: null,
      status: 'idle',
      progress: 0,
      currentStep: '',
      analysisResult: null,
      error: null,
    }),
}));

