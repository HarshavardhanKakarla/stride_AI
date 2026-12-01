/**
 * @fileoverview Play/pause, frame stepping, speed, and seek controls hook.
 */

import { useCallback } from 'react';
import { useReplayStore } from '../store/replayStore';

export function useReplayControls(videoRef) {
  const isPlaying = useReplayStore((s) => s.isPlaying);
  const currentFrame = useReplayStore((s) => s.currentFrame);
  const totalFrames = useReplayStore((s) => s.totalFrames);
  const fps = useReplayStore((s) => s.fps);
  const playbackSpeed = useReplayStore((s) => s.playbackSpeed);
  const setPlaying = useReplayStore((s) => s.setPlaying);
  const setCurrentFrame = useReplayStore((s) => s.setCurrentFrame);
  const setPlaybackSpeed = useReplayStore((s) => s.setPlaybackSpeed);

  const seekToFrame = useCallback(
    async (frameIndex) => {
      const clamped = Math.max(0, Math.min(Math.max(0, totalFrames - 1), frameIndex));
      setCurrentFrame(clamped);
      if (videoRef?.current?.setPositionAsync) {
        const positionMs = Math.round((clamped / Math.max(1, fps)) * 1000);
        try {
          await videoRef.current.setPositionAsync(positionMs);
        } catch {
          // Ignore seek errors when video is unmounted
        }
      }
    },
    [totalFrames, fps, setCurrentFrame, videoRef]
  );

  const play = useCallback(async () => {
    setPlaying(true);
    if (videoRef?.current?.playAsync) {
      try {
        await videoRef.current.playAsync();
      } catch {}
    }
  }, [setPlaying, videoRef]);

  const pause = useCallback(async () => {
    setPlaying(false);
    if (videoRef?.current?.pauseAsync) {
      try {
        await videoRef.current.pauseAsync();
      } catch {}
    }
  }, [setPlaying, videoRef]);

  const togglePlay = useCallback(() => {
    if (isPlaying) return pause();
    return play();
  }, [isPlaying, play, pause]);

  const stepForward = useCallback(
    (delta = 1) => {
      if (isPlaying) pause();
      seekToFrame(currentFrame + delta);
    },
    [isPlaying, pause, seekToFrame, currentFrame]
  );

  const stepBackward = useCallback(
    (delta = 1) => {
      if (isPlaying) pause();
      seekToFrame(currentFrame - delta);
    },
    [isPlaying, pause, seekToFrame, currentFrame]
  );

  const changeSpeed = useCallback(
    async (speed) => {
      setPlaybackSpeed(speed);
      if (videoRef?.current?.setRateAsync) {
        try {
          await videoRef.current.setRateAsync(speed, true);
        } catch {}
      }
    },
    [setPlaybackSpeed, videoRef]
  );

  return {
    isPlaying,
    currentFrame,
    totalFrames,
    playbackSpeed,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBackward,
    seekToFrame,
    changeSpeed,
  };
}

