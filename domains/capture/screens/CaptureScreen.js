/**
 * @fileoverview Crash-safe live recording screen with VisionCamera, MediaPipe pose bridge, and live skeleton overlay.
 */

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen, Text, Button, IconButton, Badge, useTheme } from '../../../platform/design';
import { loadFrameBase64 } from '../../../platform/filesystem/frameStorage';
import { CameraPreview } from '../components/CameraPreview';
import { RecordingControls } from '../components/RecordingControls';
import { BodyDetectionOverlay } from '../components/BodyDetectionOverlay';
import { useCamera } from '../hooks/useCamera';
import { useRecording } from '../hooks/useRecording';
import { useSetupValidation } from '../hooks/useSetupValidation';
import { useCaptureStore } from '../store/captureStore';
import {
  PoseLandmarkerBridge,
  SkeletonOverlay,
  useLandmarks,
  usePoseDetection,
  usePoseStore,
} from '../../pose';

export function CaptureScreen({ navigation, route }) {
  const { colors, radii, spacing } = useTheme();
  const isFocused = useIsFocused();
  const cameraRef = useRef(null);
  const poseBridgeRef = useRef(null);
  const samplingLockRef = useRef(false);
  const frameCounterRef = useRef(0);
  const isRecordingRef = useRef(false);
  const elapsedMsRef = useRef(0);

  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const [modelStatus, setModelStatus] = useState('loading');
  const storeAngle = useCaptureStore((s) => s.selectedAngle);
  const cameraAngle = route?.params?.cameraAngle || storeAngle || 'side';

  const {
    device,
    hasPermission,
    isChecking,
    cameraPosition,
    toggleFacing,
    requestPermissions,
    openSettings,
  } = useCamera();
  const { currentLandmarks, confidence, fullBodyDetected, frameBuffer } = useLandmarks();
  const { onPoseDetected } = usePoseDetection();
  const resetPose = usePoseStore((s) => s.reset);
  const clearBuffer = usePoseStore((s) => s.clearBuffer);

  const validation = useSetupValidation(currentLandmarks, confidence, cameraAngle);
  const {
    isRecording,
    elapsedMs,
    maxDurationMs,
    error: recordingError,
    startRecording,
    stopRecording,
  } = useRecording(cameraRef);

  isRecordingRef.current = isRecording;
  elapsedMsRef.current = elapsedMs;

  useEffect(() => {
    resetPose();
    frameCounterRef.current = 0;
    return () => {
      resetPose();
    };
  }, [resetPose]);

  // Live on-device pose sampling from VisionCamera snapshots -> MediaPipe WebView bridge
  useEffect(() => {
    if (!isFocused || !hasPermission || !device || modelStatus !== 'ready') {
      return undefined;
    }

    let cancelled = false;
    const interval = setInterval(async () => {
      if (cancelled || samplingLockRef.current) return;
      if (!cameraRef.current?.takeSnapshot || !poseBridgeRef.current?.isReady?.()) return;

      samplingLockRef.current = true;
      let snapUri = null;
      try {
        const snap = await cameraRef.current.takeSnapshot({ quality: 50 });
        if (cancelled || !snap?.path) return;
        snapUri = snap.path.startsWith('file://') ? snap.path : `file://${snap.path}`;
        const base64 = await loadFrameBase64(snapUri);
        if (cancelled || !base64) return;

        const rawLandmarks = await poseBridgeRef.current.detectImageBase64(base64, 3500);
        if (cancelled) return;

        const mirrored =
          cameraPosition === 'front' && Array.isArray(rawLandmarks)
            ? rawLandmarks.map((lm) => ({ ...lm, x: 1 - lm.x }))
            : rawLandmarks;

        const idx = frameCounterRef.current++;
        onPoseDetected(
          mirrored,
          idx,
          isRecordingRef.current ? elapsedMsRef.current : Date.now(),
          isRecordingRef.current
        );
      } catch {
        // Ignore transient snapshot/pose errors so live preview and recording stay uninterrupted
      } finally {
        if (snapUri) {
          FileSystem.deleteAsync?.(snapUri, { idempotent: true })?.catch?.(() => {});
        }
        samplingLockRef.current = false;
      }
    }, 450);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isFocused, hasPermission, device, modelStatus, cameraPosition, onPoseDetected]);

  const handleStartRecording = () => {
    clearBuffer();
    frameCounterRef.current = 0;
    startRecording((videoUri, durationMs) => {
      const capturedFrames = usePoseStore.getState().frameBuffer || frameBuffer;
      navigation?.navigate('Analysis', {
        videoUri,
        durationMs,
        cameraAngle,
        landmarkFrames: capturedFrames,
      });
    });
  };

  if (isChecking) {
    return (
      <SafeScreen style={styles.centered}>
        <Ionicons name="videocam-outline" size={36} color={colors.primary} style={{ marginBottom: spacing.sm }} />
        <Text variant="body" color="secondary">
          Preparing camera...
        </Text>
      </SafeScreen>
    );
  }

  if (!hasPermission) {
    return (
      <SafeScreen style={styles.centered}>
        <View
          style={[
            styles.permissionIcon,
            { backgroundColor: colors.primarySubtle, borderRadius: radii.full, marginBottom: spacing.md },
          ]}
        >
          <Ionicons name="camera-outline" size={32} color={colors.primary} />
        </View>
        <Text variant="h3" align="center">
          Camera Access Needed
        </Text>
        <Text variant="bodySmall" color="secondary" align="center" style={{ marginVertical: spacing.md }}>
          Allow camera permission to capture running form and compute gait metrics.
        </Text>
        <View style={{ width: '100%', gap: spacing.sm }}>
          <Button title="Grant Camera Access" onPress={requestPermissions} fullWidth />
          <Button title="Open App Settings" variant="secondary" onPress={openSettings} fullWidth />
        </View>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen edges={['top', 'bottom']}>
      <PoseLandmarkerBridge
        ref={poseBridgeRef}
        onStatusChange={(status) => setModelStatus(status)}
      />

      <View
        style={styles.cameraContainer}
        onLayout={(e) => setLayout(e.nativeEvent.layout)}
      >
        <CameraPreview
          ref={cameraRef}
          device={device}
          isActive={isFocused}
        />

        <BodyDetectionOverlay
          landmarks={currentLandmarks}
          fullBodyDetected={fullBodyDetected}
        />

        <SkeletonOverlay
          landmarks={currentLandmarks}
          width={layout.width}
          height={layout.height}
        />

        <View style={[styles.topHud, { padding: spacing.md }]}>
          <View style={styles.topRow}>
            <IconButton
              icon={<Ionicons name="arrow-back" size={20} color={colors.textPrimary} />}
              label="Back"
              onPress={() => navigation?.goBack()}
            />

            <View style={styles.centerPills}>
              <Badge label={`${cameraAngle.toUpperCase()} • 30 FPS`} variant="info" />
              {confidence > 0 ? (
                <Badge
                  label={fullBodyDetected ? `POSE ${Math.round(confidence * 100)}%` : `PARTIAL ${Math.round(confidence * 100)}%`}
                  variant={fullBodyDetected ? 'positive' : 'warning'}
                />
              ) : (
                <Badge
                  label={modelStatus === 'ready' ? 'POSE READY' : modelStatus === 'error' ? 'OFFLINE' : 'LOADING AI'}
                  variant={modelStatus === 'ready' ? 'neutral' : 'warning'}
                />
              )}
            </View>

            <View style={styles.rightActions}>
              <IconButton
                icon={<Ionicons name="book-outline" size={19} color={colors.textPrimary} />}
                label="User Manual"
                onPress={() => navigation?.navigate('Manual')}
              />
              <IconButton
                icon={<Ionicons name="camera-reverse-outline" size={20} color={colors.textPrimary} />}
                label="Flip Camera"
                onPress={toggleFacing}
              />
            </View>
          </View>

          {recordingError || (validation?.warnings?.length > 0 && currentLandmarks?.length > 0) ? (
            <View style={[styles.toastPill, { backgroundColor: colors.overlay, borderRadius: radii.full }]}>
              <Ionicons
                name={recordingError ? 'alert-circle-outline' : 'scan-outline'}
                size={14}
                color={recordingError ? colors.critical : colors.warning}
                style={{ marginRight: 6 }}
              />
              <Text variant="caption" style={{ color: '#FFFFFF' }}>
                {recordingError || validation.warnings[0]}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.bottomHud}>
          <RecordingControls
            isRecording={isRecording}
            elapsedMs={elapsedMs}
            maxDurationMs={maxDurationMs}
            onStart={handleStartRecording}
            onStop={stopRecording}
          />
        </View>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  permissionIcon: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#000000',
  },
  topHud: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  centerPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toastPill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 10,
  },
  bottomHud: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});

export default CaptureScreen;
