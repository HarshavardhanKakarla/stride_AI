/**
 * @fileoverview Crash-proof VisionCamera preview wrapper with format selection and ErrorBoundary.
 */

import React, { Component, forwardRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Camera, useCameraFormat } from 'react-native-vision-camera';
import { Button, Text, useTheme } from '../../../platform/design';

class CameraErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unable to start camera hardware.',
    };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback?.(this.state.message, () =>
        this.setState({ hasError: false, message: '' })
      );
    }
    return this.props.children;
  }
}

export const CameraPreview = forwardRef(function CameraPreview(
  { device, isActive = true, style, onCameraError },
  ref
) {
  const { colors, spacing } = useTheme();
  const [runtimeError, setRuntimeError] = useState(null);

  const format = useCameraFormat(device, [
    { videoResolution: { width: 1280, height: 720 } },
    { fps: 30 },
  ]);

  const targetFps =
    format && typeof format.minFps === 'number' && typeof format.maxFps === 'number'
      ? Math.min(format.maxFps, Math.max(format.minFps, 30))
      : undefined;

  if (!device) {
    return (
      <View style={[styles.fallback, { backgroundColor: colors.surface }, style]}>
        <Text variant="body" color="secondary">
          Initializing camera sensor...
        </Text>
      </View>
    );
  }

  if (runtimeError) {
    return (
      <View style={[styles.fallback, { backgroundColor: colors.surface, padding: spacing.lg }, style]}>
        <Text variant="h4" align="center">
          Camera Sensor Unavailable
        </Text>
        <Text variant="bodySmall" color="secondary" align="center" style={{ marginVertical: spacing.sm }}>
          {runtimeError}
        </Text>
        <Button title="Retry Camera" size="sm" onPress={() => setRuntimeError(null)} />
      </View>
    );
  }

  return (
    <CameraErrorBoundary
      fallback={(msg, reset) => (
        <View style={[styles.fallback, { backgroundColor: colors.surface, padding: spacing.lg }, style]}>
          <Text variant="h4" align="center">
            Camera Initialization Error
          </Text>
          <Text variant="bodySmall" color="secondary" align="center" style={{ marginVertical: spacing.sm }}>
            {msg}
          </Text>
          <Button title="Retry" size="sm" onPress={reset} />
        </View>
      )}
    >
      <Camera
        ref={ref}
        style={[StyleSheet.absoluteFill, style]}
        device={device}
        format={format}
        fps={targetFps}
        isActive={isActive}
        video={true}
        audio={false}
        onError={(err) => {
          const msg = err?.message || 'Camera runtime error';
          setRuntimeError(msg);
          onCameraError?.(err);
        }}
      />
    </CameraErrorBoundary>
  );
});

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default CameraPreview;
