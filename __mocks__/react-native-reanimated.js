const React = require('react');
const { View, Text, Image, ScrollView } = require('react-native');

const useSharedValue = (initialValue) => {
  const ref = React.useRef({ value: initialValue });
  return ref.current;
};

const useDerivedValue = (updater) => ({
  value: typeof updater === 'function' ? updater() : undefined,
});

const useAnimatedStyle = (updater) => {
  if (typeof updater === 'function') {
    return updater();
  }
  return {};
};

const useAnimatedProps = (updater) => {
  if (typeof updater === 'function') {
    return updater();
  }
  return {};
};

const useAnimatedReaction = jest.fn();
const useAnimatedScrollHandler = jest.fn(() => jest.fn());
const useAnimatedRef = () => React.useRef(null);
const useEvent = jest.fn((handler) => handler);
const useHandler = jest.fn(() => ({ context: {}, doDependenciesDiffer: false }));

const withTiming = (toValue, _config, callback) => {
  if (typeof callback === 'function') {
    callback(true);
  }
  return toValue;
};

const withSpring = (toValue, _config, callback) => {
  if (typeof callback === 'function') {
    callback(true);
  }
  return toValue;
};

const withDelay = (_delayMs, nextAnimation) => nextAnimation;
const withRepeat = (animation) => animation;
const withSequence = (...animations) => animations[animations.length - 1];
const withDecay = () => 0;
const cancelAnimation = jest.fn();
const interpolate = (value, inputRange, outputRange) => {
  if (!inputRange || !outputRange || inputRange.length < 2 || outputRange.length < 2) {
    return value;
  }
  const [inMin, inMax] = inputRange;
  const [outMin, outMax] = outputRange;
  if (inMax === inMin) return outMin;
  const ratio = (value - inMin) / (inMax - inMin);
  return outMin + ratio * (outMax - outMin);
};

const extrapolate = {
  EXTEND: 'extend',
  CLAMP: 'clamp',
  IDENTITY: 'identity',
};

const runOnJS = (fn) => (...args) => fn(...args);
const runOnUI = (fn) => (...args) => fn(...args);

const Easing = {
  linear: (t) => t,
  ease: (t) => t,
  quad: (t) => t * t,
  cubic: (t) => t * t * t,
  in: (fn) => fn,
  out: (fn) => fn,
  inOut: (fn) => fn,
  bezier: () => (t) => t,
};

const createAnimationBuilder = () => ({
  duration: () => createAnimationBuilder(),
  delay: () => createAnimationBuilder(),
  springify: () => createAnimationBuilder(),
  damping: () => createAnimationBuilder(),
  stiffness: () => createAnimationBuilder(),
  withCallback: () => createAnimationBuilder(),
});

const createAnimatedComponent = (Component) => {
  const AnimatedComponent = React.forwardRef((props, ref) =>
    React.createElement(Component, { ...props, ref })
  );
  AnimatedComponent.displayName = `Animated(${
    Component.displayName || Component.name || 'Component'
  })`;
  return AnimatedComponent;
};

const Animated = {
  View: createAnimatedComponent(View),
  Text: createAnimatedComponent(Text),
  Image: createAnimatedComponent(Image),
  ScrollView: createAnimatedComponent(ScrollView),
  createAnimatedComponent,
};

module.exports = {
  __esModule: true,
  default: Animated,
  Animated,
  View: Animated.View,
  Text: Animated.Text,
  Image: Animated.Image,
  ScrollView: Animated.ScrollView,
  createAnimatedComponent,
  useSharedValue,
  useDerivedValue,
  useAnimatedStyle,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedRef,
  useEvent,
  useHandler,
  withTiming,
  withSpring,
  withDelay,
  withRepeat,
  withSequence,
  withDecay,
  cancelAnimation,
  interpolate,
  Extrapolation: extrapolate,
  Extrapolate: extrapolate,
  runOnJS,
  runOnUI,
  Easing,
  FadeIn: createAnimationBuilder(),
  FadeOut: createAnimationBuilder(),
  FadeInDown: createAnimationBuilder(),
  FadeInUp: createAnimationBuilder(),
  SlideInRight: createAnimationBuilder(),
  SlideOutLeft: createAnimationBuilder(),
  Layout: createAnimationBuilder(),
};
