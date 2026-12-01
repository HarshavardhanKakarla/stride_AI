/**
 * @fileoverview Crash-safe live recording screen with VisionCamera, branded HUD, and pose overlay.
 */

import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen, Text, Button, IconButton, Badge, useTheme } from '../../../platform/design';
import { CameraPreview } from '../components/CameraPreview';
import { RecordingControls } from '../components/RecordingControls';
import { BodyDetectionOverlay } from '../components/BodyDetectionOverlay';
import { useCamera } from '../hooks/useCamera';
import { useRecording } from '../hooks/useRecording';
import { useSetupValidation } from '../hooks/useSetupValidation';
import { useCaptureStore } from '../store/captureStore';
import { SkeletonOverlay, useLandmarks } from '../../pose';

export function CaptureScreen({ navigation, route }) {
  const { colors, radii, spacing } = useTheme();
  const isFocused = useIsFocused();
  const cameraRef = useRef(null);
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const storeAngle = useCaptureStore((s) => s.selectedAngle);
  const cameraAngle = route?.params?.cameraAngle || storeAngle || 'side';

  const { device, hasPermission, isChecking, toggleFacing, requestPermissions, openSettings } = useCamera();
  const { currentLandmarks, confidence, fullBodyDetected, frameBuffer } = useLandmarks();
  const validation = useSetupValidation(currentLandmarks, confidence, cameraAngle);
  const {
    isRecording,
    elapsedMs,
    maxDurationMs,
    error: recordingError,
    startRecording,
    stopRecording,
  } = useRecording(cameraRef);

  const handleRecordingFinished = (videoUri, durationMs) => {
    navigation?.navigate('Analysis', {
      videoUri,
      durationMs,
      cameraAngle,
      landmarkFrames: frameBuffer,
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
                  label={fullBodyDetected ? `LOCKED ${Math.round(confidence * 100)}%` : `${Math.round(confidence * 100)}%`}
                  variant={fullBodyDetected ? 'positive' : 'warning'}
                />
              ) : null}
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
            onStart={() => startRecording(handleRecordingFinished)}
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
