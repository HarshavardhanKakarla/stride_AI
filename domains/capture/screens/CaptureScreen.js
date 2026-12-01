/**
 * @fileoverview Live recording screen with VisionCamera, real-time pose skeleton, setup validation, and 60s timer.
 */

import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFrameProcessor } from 'react-native-vision-camera';
import { SafeScreen, Text, Button, IconButton, useTheme } from '../../../platform/design';
import { CameraPreview } from '../components/CameraPreview';
import { RecordingControls } from '../components/RecordingControls';
import { SetupValidator } from '../components/SetupValidator';
import { BodyDetectionOverlay } from '../components/BodyDetectionOverlay';
import { useCamera } from '../hooks/useCamera';
import { useRecording } from '../hooks/useRecording';
import { useSetupValidation } from '../hooks/useSetupValidation';
import { useCaptureStore } from '../store/captureStore';
import { SkeletonOverlay, PoseConfidence, useLandmarks } from '../../pose';

export function CaptureScreen({ navigation, route }) {
  const { spacing } = useTheme();
  const cameraRef = useRef(null);
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const storeAngle = useCaptureStore((s) => s.selectedAngle);
  const cameraAngle = route?.params?.cameraAngle || storeAngle || 'side';

  const { device, hasPermission, isChecking, toggleFacing, requestPermissions } = useCamera();
  const { currentLandmarks, confidence, fullBodyDetected, frameBuffer } = useLandmarks();
  const validation = useSetupValidation(currentLandmarks, confidence, cameraAngle);
  const { isRecording, elapsedMs, maxDurationMs, startRecording, stopRecording } = useRecording(cameraRef);

  const frameProcessor = useFrameProcessor(() => {
    'worklet';
    // Native MediaPipe PoseLandmarker frame processor runs here in dev-client builds
  }, []);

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
        <Text variant="body" color="secondary">
          Checking camera permissions...
        </Text>
      </SafeScreen>
    );
  }

  if (!hasPermission) {
    return (
      <SafeScreen style={styles.centered}>
        <Text variant="h3" align="center">
          Camera Permission Required
        </Text>
        <Text variant="bodySmall" color="secondary" align="center" style={{ marginVertical: spacing.md }}>
          StrideAI needs camera access to record and analyze your running form.
        </Text>
        <Button title="Grant Camera Access" onPress={requestPermissions} />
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
          isActive={true}
          frameProcessor={frameProcessor}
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
            <IconButton icon="←" label="Back" onPress={() => navigation?.goBack()} />
            <PoseConfidence confidence={confidence} fullBodyDetected={fullBodyDetected} />
            <IconButton icon="⇄" label="Flip Camera" onPress={toggleFacing} />
          </View>
          <View style={{ marginTop: spacing.sm }}>
            <SetupValidator validation={validation} />
          </View>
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
    alignItems: 'flex-start',
  },
  bottomHud: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});

export default CaptureScreen;

