/**
 * @fileoverview Recording state machine hook with 60-second limit and frame timer.
 */

import { useCallback, useEffect, useRef } from 'react';
import { useCaptureStore } from '../store/captureStore';
import { RECORDING_CONFIG } from '../constants/setupRequirements';

export function useRecording(cameraRef) {
  const recordingState = useCaptureStore((s) => s.recordingState);
  const elapsedMs = useCaptureStore((s) => s.elapsedMs);
  const setRecordingState = useCaptureStore((s) => s.setRecordingState);
  const setElapsedMs = useCaptureStore((s) => s.setElapsedMs);
  const setVideoUri = useCaptureStore((s) => s.setVideoUri);
  const setError = useCaptureStore((s) => s.setError);

  const timerRef = useRef(null);
  const startTimeRef = useRef(0);

  const stopRecording = useCallback(async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (cameraRef?.current?.stopRecording) {
      try {
        await cameraRef.current.stopRecording();
      } catch (err) {
        setError(err?.message || 'Failed to stop recording');
        return;
      }
    }
    setRecordingState('done');
  }, [cameraRef, setRecordingState, setError]);

  const startRecording = useCallback(
    async (onFinished) => {
      try {
        setRecordingState('recording');
        setElapsedMs(0);
        startTimeRef.current = Date.now();

        timerRef.current = setInterval(() => {
          const elapsed = Date.now() - startTimeRef.current;
          setElapsedMs(elapsed);
          if (elapsed >= RECORDING_CONFIG.MAX_DURATION_MS) {
            stopRecording();
          }
        }, 100);

        if (cameraRef?.current?.startRecording) {
          cameraRef.current.startRecording({
            onRecordingFinished: (video) => {
              const uri = video?.path ? `file://${video.path}` : video?.uri;
              setVideoUri(uri);
              setRecordingState('done');
              if (onFinished) onFinished(uri, Date.now() - startTimeRef.current);
            },
            onRecordingError: (err) => {
              setError(err?.message || 'Recording failed');
            },
          });
        }
      } catch (err) {
        setError(err?.message || 'Unable to start recording');
      }
    },
    [cameraRef, setRecordingState, setElapsedMs, setVideoUri, setError, stopRecording]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return {
    recordingState,
    elapsedMs,
    maxDurationMs: RECORDING_CONFIG.MAX_DURATION_MS,
    isRecording: recordingState === 'recording',
    startRecording,
    stopRecording,
  };
}

