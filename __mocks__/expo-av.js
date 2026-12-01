const React = require('react');
const { View } = require('react-native');

const ResizeMode = {
  CONTAIN: 'contain',
  COVER: 'cover',
  STRETCH: 'stretch',
};

const Video = React.forwardRef((props, ref) => {
  const { children, onLoad, onPlaybackStatusUpdate, source, ...rest } = props;
  const statusRef = React.useRef({
    isLoaded: true,
    isPlaying: Boolean(props.shouldPlay),
    positionMillis: 0,
    durationMillis: 3000,
    rate: props.rate || 1.0,
    shouldPlay: Boolean(props.shouldPlay),
    isLooping: Boolean(props.isLooping),
    didJustFinish: false,
  });

  React.useImperativeHandle(ref, () => ({
    playAsync: jest.fn(async () => {
      statusRef.current = { ...statusRef.current, isPlaying: true, shouldPlay: true };
      return statusRef.current;
    }),
    pauseAsync: jest.fn(async () => {
      statusRef.current = { ...statusRef.current, isPlaying: false, shouldPlay: false };
      return statusRef.current;
    }),
    stopAsync: jest.fn(async () => {
      statusRef.current = {
        ...statusRef.current,
        isPlaying: false,
        shouldPlay: false,
        positionMillis: 0,
      };
      return statusRef.current;
    }),
    setPositionAsync: jest.fn(async (positionMillis) => {
      statusRef.current = { ...statusRef.current, positionMillis };
      if (typeof onPlaybackStatusUpdate === 'function') {
        onPlaybackStatusUpdate(statusRef.current);
      }
      return statusRef.current;
    }),
    setRateAsync: jest.fn(async (rate) => {
      statusRef.current = { ...statusRef.current, rate };
      return statusRef.current;
    }),
    loadAsync: jest.fn(async () => statusRef.current),
    unloadAsync: jest.fn(async () => ({ isLoaded: false })),
    getStatusAsync: jest.fn(async () => statusRef.current),
    replayAsync: jest.fn(async () => {
      statusRef.current = { ...statusRef.current, positionMillis: 0, isPlaying: true };
      return statusRef.current;
    }),
  }));

  React.useEffect(() => {
    if (typeof onLoad === 'function') {
      onLoad(statusRef.current);
    }
  }, [onLoad]);

  return React.createElement(
    View,
    {
      testID: props.testID || 'mock-expo-av-video',
      accessibilityLabel: source && source.uri ? source.uri : undefined,
      ...rest,
    },
    children
  );
});

Video.displayName = 'Video';

const createMockSound = () => ({
  playAsync: jest.fn(async () => ({ isLoaded: true, isPlaying: true })),
  pauseAsync: jest.fn(async () => ({ isLoaded: true, isPlaying: false })),
  stopAsync: jest.fn(async () => ({ isLoaded: true, isPlaying: false })),
  unloadAsync: jest.fn(async () => ({ isLoaded: false })),
  setPositionAsync: jest.fn(async (pos) => ({ isLoaded: true, positionMillis: pos })),
  setVolumeAsync: jest.fn(async () => ({ isLoaded: true })),
  getStatusAsync: jest.fn(async () => ({ isLoaded: true, isPlaying: false })),
  setOnPlaybackStatusUpdate: jest.fn(),
});

const Audio = {
  Sound: {
    createAsync: jest.fn(async () => ({
      sound: createMockSound(),
      status: { isLoaded: true, isPlaying: false },
    })),
  },
  Recording: jest.fn(() => ({
    prepareToRecordAsync: jest.fn(async () => {}),
    startAsync: jest.fn(async () => {}),
    stopAndUnloadAsync: jest.fn(async () => {}),
    getURI: jest.fn(() => 'file:///mock/audio/recording.m4a'),
  })),
  setAudioModeAsync: jest.fn(async () => {}),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true, status: 'granted' })),
  getPermissionsAsync: jest.fn(async () => ({ granted: true, status: 'granted' })),
  InterruptionModeIOS: { DoNotMix: 1, DuckOthers: 2 },
  InterruptionModeAndroid: { DoNotMix: 1, DuckOthers: 2 },
};

module.exports = {
  __esModule: true,
  Video,
  Audio,
  ResizeMode,
};
