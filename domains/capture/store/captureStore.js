/**
 * @fileoverview Zustand 5 store for camera capture & recording session state.
 */

import { create } from 'zustand';

export const useCaptureStore = create((set) => ({
  selectedAngle: 'side',
  recordingState: 'idle', // 'idle' | 'validating' | 'ready' | 'recording' | 'processing' | 'done' | 'error'
  elapsedMs: 0,
  videoUri: null,
  setupChecks: {
    fullBodyVisible: false,
    lightingOk: true,
    distanceOk: false,
    angleOk: true,
  },
  error: null,

  setSelectedAngle: (selectedAngle) => set({ selectedAngle }),
  setRecordingState: (recordingState) => set({ recordingState }),
  setElapsedMs: (elapsedMs) => set({ elapsedMs }),
  setVideoUri: (videoUri) => set({ videoUri }),
  setSetupChecks: (checks) =>
    set((state) => ({ setupChecks: { ...state.setupChecks, ...checks } })),
  setError: (error) => set({ error, recordingState: 'error' }),
  reset: () =>
    set({
      recordingState: 'idle',
      elapsedMs: 0,
      videoUri: null,
      error: null,
    }),
}));

