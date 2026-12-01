const React = require('react');
const { View } = require('react-native');

const CameraType = {
  front: 'front',
  back: 'back',
};

const FlashMode = {
  on: 'on',
  off: 'off',
  auto: 'auto',
  torch: 'torch',
};

const VideoQuality = {
  '2160p': '2160p',
  '1080p': '1080p',
  '720p': '720p',
  '480p': '480p',
  '4:3': '4:3',
};

const MockCamera = React.forwardRef((props, ref) => {
  const { children, onCameraReady, ...rest } = props;

  React.useImperativeHandle(ref, () => ({
    takePictureAsync: jest.fn(async (options = {}) => ({
      uri: 'file:///mock/camera/photo.jpg',
      width: 1920,
      height: 1080,
      base64: options.base64 ? 'bW9ja19waG90bw==' : undefined,
    })),
    recordAsync: jest.fn(async () => ({
      uri: 'file:///mock/camera/video.mp4',
    })),
    stopRecording: jest.fn(),
    pausePreview: jest.fn(async () => {}),
    resumePreview: jest.fn(async () => {}),
    getSupportedRatiosAsync: jest.fn(async () => ['16:9', '4:3']),
    getAvailablePictureSizesAsync: jest.fn(async () => ['1920x1080', '1280x720']),
  }));

  React.useEffect(() => {
    if (typeof onCameraReady === 'function') {
      onCameraReady();
    }
  }, [onCameraReady]);

  return React.createElement(
    View,
    { testID: props.testID || 'mock-expo-camera', ...rest },
    children
  );
});

MockCamera.displayName = 'MockCamera';
MockCamera.Constants = {
  Type: CameraType,
  FlashMode,
  VideoQuality,
};
MockCamera.requestCameraPermissionsAsync = jest.fn(async () => ({
  status: 'granted',
  granted: true,
  canAskAgain: true,
  expires: 'never',
}));
MockCamera.getCameraPermissionsAsync = jest.fn(async () => ({
  status: 'granted',
  granted: true,
  canAskAgain: true,
  expires: 'never',
}));
MockCamera.requestMicrophonePermissionsAsync = jest.fn(async () => ({
  status: 'granted',
  granted: true,
  canAskAgain: true,
  expires: 'never',
}));
MockCamera.getMicrophonePermissionsAsync = jest.fn(async () => ({
  status: 'granted',
  granted: true,
  canAskAgain: true,
  expires: 'never',
}));

const useCameraPermissions = jest.fn(() => [
  { status: 'granted', granted: true, canAskAgain: true, expires: 'never' },
  jest.fn(async () => ({
    status: 'granted',
    granted: true,
    canAskAgain: true,
    expires: 'never',
  })),
]);

const useMicrophonePermissions = jest.fn(() => [
  { status: 'granted', granted: true, canAskAgain: true, expires: 'never' },
  jest.fn(async () => ({
    status: 'granted',
    granted: true,
    canAskAgain: true,
    expires: 'never',
  })),
]);

module.exports = {
  __esModule: true,
  Camera: MockCamera,
  CameraView: MockCamera,
  MockCamera,
  CameraType,
  FlashMode,
  VideoQuality,
  useCameraPermissions,
  useMicrophonePermissions,
  requestCameraPermissionsAsync: MockCamera.requestCameraPermissionsAsync,
  getCameraPermissionsAsync: MockCamera.getCameraPermissionsAsync,
};
