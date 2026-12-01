const React = require('react');
const { View, Text: RNText } = require('react-native');

const createMockSvgComponent = (name) => {
  const Component = React.forwardRef(({ children, ...props }, ref) =>
    React.createElement(
      View,
      {
        ref,
        testID: props.testID || `mock-svg-${name.toLowerCase()}`,
        ...props,
      },
      children
    )
  );
  Component.displayName = name;
  return Component;
};

const Svg = createMockSvgComponent('Svg');
const Line = createMockSvgComponent('Line');
const Circle = createMockSvgComponent('Circle');
const G = createMockSvgComponent('G');
const Path = createMockSvgComponent('Path');
const Rect = createMockSvgComponent('Rect');
const Polygon = createMockSvgComponent('Polygon');
const Polyline = createMockSvgComponent('Polyline');
const Ellipse = createMockSvgComponent('Ellipse');
const Defs = createMockSvgComponent('Defs');
const LinearGradient = createMockSvgComponent('LinearGradient');
const RadialGradient = createMockSvgComponent('RadialGradient');
const Stop = createMockSvgComponent('Stop');
const ClipPath = createMockSvgComponent('ClipPath');
const Use = createMockSvgComponent('Use');
const Symbol = createMockSvgComponent('Symbol');
const TSpan = React.forwardRef(({ children, ...props }, ref) =>
  React.createElement(RNText, { ref, ...props }, children)
);
TSpan.displayName = 'TSpan';

const Text = React.forwardRef(({ children, ...props }, ref) =>
  React.createElement(
    RNText,
    {
      ref,
      testID: props.testID || 'mock-svg-text',
      ...props,
    },
    children
  )
);
Text.displayName = 'SvgText';

module.exports = {
  __esModule: true,
  default: Svg,
  Svg,
  Line,
  Circle,
  Text,
  TSpan,
  G,
  Path,
  Rect,
  Polygon,
  Polyline,
  Ellipse,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  ClipPath,
  Use,
  Symbol,
};
