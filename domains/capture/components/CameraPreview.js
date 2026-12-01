/**
 * @fileoverview VisionCamera preview wrapper with live frame processor hook.
 */

import React, { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Camera } from 'react-native-vision-camera';
import { Text, useTheme } from '../../../platform/design';

export const CameraPreview = forwardRef(function CameraPreview(
  { device, isActive = true, frameProcessor, style },
  ref
) {
  const { colors } = useTheme();

  if (!device) {
    return (
      <View style={[styles.fallback, { backgroundColor: colors.surface }, style]}>
        <Text variant="body" color="secondary">
          Initializing camera sensor...
        </Text>
      </View>
    );
  }

  return (
    <Camera
      ref={ref}
      style={[StyleSheet.absoluteFill, style]}
      device={device}
      isActive={isActive}
      video={true}
      audio={false}
      fps={30}
      frameProcessor={frameProcessor}
      pixelFormat="yuv"
    />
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

