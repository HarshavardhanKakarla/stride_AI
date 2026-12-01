const React = require('react');
const { View } = require('react-native');

const createMockPlayer = (source, setup) => {
  const player = {
    source,
    playing: false,
    loop: false,
    muted: false,
    currentTime: 0,
    duration: 3,
    volume: 1,
    playbackRate: 1,
    timeUpdateEventInterval: 0,
    status: 'readyToPlay',
    play: jest.fn(() => {
      player.playing = true;
    }),
    pause: jest.fn(() => {
      player.playing = false;
    }),
    replay: jest.fn(() => {
      player.currentTime = 0;
      player.playing = true;
    }),
    seekBy: jest.fn((seconds) => {
      player.currentTime = Math.max(0, player.currentTime + seconds);
    }),
    replace: jest.fn(),
    replaceAsync: jest.fn(async () => {}),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
  };
  if (typeof setup === 'function') {
    setup(player);
  }
  return player;
};

const useVideoPlayer = jest.fn((source, setup) => {
  const ref = React.useRef(null);
  if (!ref.current) {
    ref.current = createMockPlayer(source, setup);
  }
  return ref.current;
});

const createVideoPlayer = jest.fn((source) => createMockPlayer(source));

const VideoView = React.forwardRef(({ children, player, ...rest }, ref) =>
  React.createElement(
    View,
    {
      ref,
      testID: rest.testID || 'mock-expo-video-view',
      ...rest,
    },
    children
  )
);

VideoView.displayName = 'VideoView';

module.exports = {
  __esModule: true,
  VideoView,
  useVideoPlayer,
  createVideoPlayer,
  isPictureInPictureSupported: jest.fn(() => false),
};

