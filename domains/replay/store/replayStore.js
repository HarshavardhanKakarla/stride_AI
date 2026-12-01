/**
 * @fileoverview Zustand 5 store for interactive biomechanics replay state.
 */

import { create } from 'zustand';
import { DEFAULT_OVERLAYS } from '../constants/replayConfig';

export const useReplayStore = create((set) => ({
  isPlaying: false,
  currentFrame: 0,
  totalFrames: 0,
  fps: 30,
  playbackSpeed: 1.0,
  selectedJointId: null,
  overlays: { ...DEFAULT_OVERLAYS },

  setPlaying: (isPlaying) => set({ isPlaying }),
  togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setCurrentFrame: (frame) =>
    set((s) => ({
      currentFrame: Math.max(0, Math.min(Math.max(0, s.totalFrames - 1), frame)),
    })),
  setTotalFrames: (totalFrames) => set({ totalFrames }),
  setFps: (fps) => set({ fps }),
  setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
  setSelectedJointId: (selectedJointId) => set({ selectedJointId }),
  toggleOverlay: (key) =>
    set((s) => ({
      overlays: { ...s.overlays, [key]: !s.overlays[key] },
    })),
  reset: () =>
    set({
      isPlaying: false,
      currentFrame: 0,
      totalFrames: 0,
      playbackSpeed: 1.0,
      selectedJointId: null,
      overlays: { ...DEFAULT_OVERLAYS },
    }),
}));

