const React = require('react');
const { View } = require('react-native');

const mockDeviceBack = {
  id: 'back-camera-0',
  position: 'back',
  name: 'Back Wide Camera',
  hasFlash: true,
  hasTorch: true,
  isMultiCam: false,
  minZoom: 1,
  maxZoom: 8,
  neutralZoom: 1,
  supportsFocus: true,
  supportsLowLightBoost: false,
  formats: [
    {
      videoWidth: 1920,
      videoHeight: 1080,
      photoWidth: 4032,
      photoHeight: 3024,
      minFps: 30,
      maxFps: 60,
    },
  ],
};

const mockDeviceFront = {
  id: 'front-camera-1',
  position: 'front',
  name: 'Front Camera',
  hasFlash: false,
  hasTorch: false,
  isMultiCam: false,
  minZoom: 1,
  maxZoom: 4,
  neutralZoom: 1,
  supportsFocus: false,
  supportsLowLightBoost: false,
  formats: [
    {
      videoWidth: 1280,
      videoHeight: 720,
      photoWidth: 1920,
      photoHeight: 1080,
      minFps: 30,
      maxFps: 30,
    },
  ],
};

const Camera = React.forwardRef((props, ref) => {
  const { children, onInitialized, ...rest } = props;

  React.useImperativeHandle(ref, () => ({
    takePhoto: jest.fn(async () => ({
      path: '/mock/vision/photo.jpg',
      width: 4032,
      height: 3024,
      isRawPhoto: false,
      orientation: 'portrait',
    })),
    takeSnapshot: jest.fn(async () => ({
      path: '/mock/vision/snapshot.jpg',
      width: 1920,
      height: 1080,
      isRawPhoto: false,
      orientation: 'portrait',
    })),
    startRecording: jest.fn((options = {}) => {
      if (typeof options.onRecordingFinished === 'function') {
        options.onRecordingFinished({
          path: '/mock/vision/recording.mp4',
          duration: 3.0,
        });
      }
    }),
    stopRecording: jest.fn(async () => {}),
    pauseRecording: jest.fn(async () => {}),
    resumeRecording: jest.fn(async () => {}),
    focus: jest.fn(async () => {}),
  }));

  React.useEffect(() => {
    if (typeof onInitialized === 'function') {
      onInitialized();
    }
  }, [onInitialized]);

  return React.createElement(
    View,
    { testID: props.testID || 'mock-vision-camera', ...rest },
    children
  );
});

Camera.displayName = 'VisionCamera';
Camera.getAvailableCameraDevices = jest.fn(() => [mockDeviceBack, mockDeviceFront]);
Camera.getCameraPermissionStatus = jest.fn(() => 'granted');
Camera.getMicrophonePermissionStatus = jest.fn(() => 'granted');
Camera.requestCameraPermission = jest.fn(async () => 'granted');
Camera.requestMicrophonePermission = jest.fn(async () => 'granted');

const useCameraDevice = jest.fn((position = 'back') =>
  position === 'front' ? mockDeviceFront : mockDeviceBack
);

const useCameraDevices = jest.fn(() => [mockDeviceBack, mockDeviceFront]);

const useFrameProcessor = jest.fn((processor, deps = []) => processor);

const useCameraFormat = jest.fn((device) =>
  device && device.formats ? device.formats[0] : mockDeviceBack.formats[0]
);

const useCameraPermission = jest.fn(() => ({
  hasPermission: true,
  requestPermission: jest.fn(async () => true),
}));

const useMicrophonePermission = jest.fn(() => ({
  hasPermission: true,
  requestPermission: jest.fn(async () => true),
}));

const Templates = {
  FrameProcessing: { videoWidth: 1280, videoHeight: 720, fps: 30 },
  FullHD: { videoWidth: 1920, videoHeight: 1080, fps: 60 },
};

const runAtTargetFps = jest.fn((_fps, fn) => fn());

module.exports = {
  __esModule: true,
  Camera,
  VisionCamera: Camera,
  useCameraDevice,
  useCameraDevices,
  useFrameProcessor,
  useCameraFormat,
  useCameraPermission,
  useMicrophonePermission,
  Templates,
  runAtTargetFps,
  mockDeviceBack,
  mockDeviceFront,
};
