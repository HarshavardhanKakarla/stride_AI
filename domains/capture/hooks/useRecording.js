/**
 * @fileoverview Recording state machine hook with 60-second limit and frame timer.
 */

import { useCallback, useEffect, useRef } from 'react';
import { useCaptureStore } from '../store/captureStore';
import { RECORDING_CONFIG } from '../constants/setupRequirements';

export function useRecording(cameraRef) {
  const recordingState = useCaptureStore((s) => s.recordingState);
  const elapsedMs = useCaptureStore((s) => s.elapsedMs);
  const error = useCaptureStore((s) => s.error);
  const setRecordingState = useCaptureStore((s) => s.setRecordingState);
  const setElapsedMs = useCaptureStore((s) => s.setElapsedMs);
  const setVideoUri = useCaptureStore((s) => s.setVideoUri);
  const setError = useCaptureStore((s) => s.setError);

  const timerRef = useRef(null);
  const startTimeRef = useRef(0);
  const isRecordingRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(async () => {
    clearTimer();
    if (!isRecordingRef.current) {
      setRecordingState('idle');
      return;
    }
    isRecordingRef.current = false;

    if (cameraRef?.current?.stopRecording) {
      try {
        await cameraRef.current.stopRecording();
      } catch (err) {
        setError(err?.message || 'Failed to stop recording');
        setRecordingState('idle');
        return;
      }
    }
    setRecordingState('done');
  }, [cameraRef, clearTimer, setRecordingState, setError]);

  const startRecording = useCallback(
    async (onFinished) => {
      if (isRecordingRef.current) return;
      if (!cameraRef?.current?.startRecording) {
        setError('Camera is not ready yet.');
        return;
      }

      try {
        setError(null);
        setRecordingState('recording');
        setElapsedMs(0);
        startTimeRef.current = Date.now();
        isRecordingRef.current = true;

        timerRef.current = setInterval(() => {
          const elapsed = Date.now() - startTimeRef.current;
          setElapsedMs(elapsed);
          if (elapsed >= RECORDING_CONFIG.MAX_DURATION_MS) {
            stopRecording();
          }
        }, 100);

        cameraRef.current.startRecording({
          onRecordingFinished: (video) => {
            clearTimer();
            isRecordingRef.current = false;
            const uri = video?.path ? `file://${video.path}` : video?.uri;
            setVideoUri(uri);
            setRecordingState('done');
            if (onFinished) onFinished(uri, Date.now() - startTimeRef.current);
          },
          onRecordingError: (err) => {
            clearTimer();
            isRecordingRef.current = false;
            setRecordingState('idle');
            setError(err?.message || 'Recording failed');
          },
        });
      } catch (err) {
        clearTimer();
        isRecordingRef.current = false;
        setRecordingState('idle');
        setError(err?.message || 'Unable to start recording');
      }
    },
    [cameraRef, clearTimer, setRecordingState, setElapsedMs, setVideoUri, setError, stopRecording]
  );

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return {
    recordingState,
    elapsedMs,
    maxDurationMs: RECORDING_CONFIG.MAX_DURATION_MS,
    isRecording: recordingState === 'recording',
    error,
    startRecording,
    stopRecording,
  };
}
