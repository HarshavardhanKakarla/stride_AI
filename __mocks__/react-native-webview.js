const React = require('react');
const { View } = require('react-native');

const WebView = React.forwardRef((props, ref) => {
  React.useImperativeHandle(ref, () => ({
    postMessage: jest.fn(),
    reload: jest.fn(),
    injectJavaScript: jest.fn(),
  }));

  return React.createElement(View, {
    testID: props.testID || 'mock-webview',
  });
});

WebView.displayName = 'WebView';

module.exports = {
  __esModule: true,
  default: WebView,
  WebView,
};

