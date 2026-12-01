/**
 * @fileoverview Public barrel export for the Capture domain.
 */

export { AngleSelectScreen } from './screens/AngleSelectScreen';
export { SetupGuideScreen } from './screens/SetupGuideScreen';
export { CaptureScreen } from './screens/CaptureScreen';
export { CameraPreview } from './components/CameraPreview';
export { RecordingControls } from './components/RecordingControls';
export { SetupValidator } from './components/SetupValidator';
export { AngleGuide } from './components/AngleGuide';
export { BodyDetectionOverlay } from './components/BodyDetectionOverlay';
export { useCamera } from './hooks/useCamera';
export { useRecording } from './hooks/useRecording';
export { useSetupValidation } from './hooks/useSetupValidation';
export { useCaptureStore } from './store/captureStore';
export * from './constants/cameraAngles';
export * from './constants/setupRequirements';

