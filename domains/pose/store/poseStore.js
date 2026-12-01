/**
 * @fileoverview Zustand 5 store for real-time and offline pose landmark tracking.
 */

import { create } from 'zustand';

export const usePoseStore = create((set) => ({
  currentLandmarks: null,
  confidence: 0,
  fullBodyDetected: false,
  isDetecting: false,
  frameBuffer: [],
  warnings: [],

  setCurrentPose: (landmarks, confidence, fullBodyDetected, warnings = []) =>
    set({ currentLandmarks: landmarks, confidence, fullBodyDetected, warnings }),

  appendFrame: (frame) =>
    set((state) => ({
      frameBuffer: [...state.frameBuffer, frame],
    })),

  setDetecting: (isDetecting) => set({ isDetecting }),

  clearBuffer: () => set({ frameBuffer: [] }),

  reset: () =>
    set({
      currentLandmarks: null,
      confidence: 0,
      fullBodyDetected: false,
      isDetecting: false,
      frameBuffer: [],
      warnings: [],
    }),
}));

