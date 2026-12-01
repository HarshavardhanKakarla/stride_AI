import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemeProvider } from '../../../platform/design';
import { AngleSelectScreen } from '../screens/AngleSelectScreen';
import { SetupGuideScreen } from '../screens/SetupGuideScreen';
import { CaptureScreen } from '../screens/CaptureScreen';
import { ManualScreen } from '../../manual';

jest.mock('@react-navigation/native', () => ({
  useIsFocused: () => true,
}));

jest.mock('@expo/vector-icons', () => {
  const ReactLib = require('react');
  const { Text: RNText } = require('react-native');
  return {
    Ionicons: ({ name }) => ReactLib.createElement(RNText, null, name),
  };
});

describe('Capture & Manual UI screens', () => {
  const wrap = (node) => render(<ThemeProvider>{node}</ThemeProvider>);

  test('AngleSelectScreen renders branded header and camera angles', () => {
    const { getByText } = wrap(<AngleSelectScreen navigation={{ navigate: jest.fn() }} />);
    expect(getByText('Capture Session')).toBeTruthy();
    expect(getByText('Side View')).toBeTruthy();
    expect(getByText('Start Camera')).toBeTruthy();
  });

  test('SetupGuideScreen renders framing checklist cleanly', () => {
    const { getByText } = wrap(
      <SetupGuideScreen navigation={{ navigate: jest.fn(), goBack: jest.fn() }} />
    );
    expect(getByText('Framing Check')).toBeTruthy();
    expect(getByText('Open Camera')).toBeTruthy();
  });

  test('CaptureScreen renders camera preview without frameProcessor crash', async () => {
    const { findByTestId } = wrap(
      <CaptureScreen navigation={{ navigate: jest.fn(), goBack: jest.fn() }} />
    );
    expect(await findByTestId('mock-vision-camera')).toBeTruthy();
  });

  test('ManualScreen renders Athlete & Coach Manual sections', () => {
    const { getByText } = wrap(<ManualScreen navigation={{ canGoBack: () => false }} />);
    expect(getByText('Athlete & Coach Manual')).toBeTruthy();
    expect(getByText('Quick Start Guide')).toBeTruthy();
    expect(getByText('Camera Placement & Angles')).toBeTruthy();
  });
});

