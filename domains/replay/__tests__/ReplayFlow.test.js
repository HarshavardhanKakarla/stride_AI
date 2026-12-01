import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { ThemeProvider } from '../../../platform/design';
import { ReplayScreen } from '../screens/ReplayScreen';
import { processPoseFrame } from '../../pose/workers/poseWorker';

const { generatePatternData, PATTERNS, createNeutralLandmarks } = require('../../../scripts/generate-test-data');

jest.mock('@expo/vector-icons', () => {
  const ReactLib = require('react');
  const { Text: RNText } = require('react-native');
  return {
    Ionicons: ({ name }) => ReactLib.createElement(RNText, null, name),
  };
});

describe('Pose worker & Replay joint selection / overlays', () => {
  const wrap = (node) => render(<ThemeProvider>{node}</ThemeProvider>);

  test('processPoseFrame validates 33-point landmarks in screen space', () => {
    const raw = createNeutralLandmarks();
    const res = processPoseFrame(raw);
    expect(res.landmarks).toHaveLength(33);
    expect(res.fullBodyDetected).toBe(true);
    expect(res.confidence).toBeGreaterThan(0.8);
    expect(res.landmarks[0].x).toBeGreaterThan(0);
    expect(res.landmarks[0].x).toBeLessThan(1);
  });

  test('ReplayScreen renders skeleton, detections, and opens JointInspector on joint tap', () => {
    const data = generatePatternData(PATTERNS.IDEAL_RUNNER, { frameCount: 10, fps: 30 });
    const frames = data.frames.map((f) => ({ ...f, timestampMs: f.timestamp }));

    const { getByText, getByLabelText, getByTestId } = wrap(
      <ReplayScreen
        navigation={{ goBack: jest.fn() }}
        route={{
          params: {
            runId: 'run-test-1',
            videoUri: 'file:///mock/run.mp4',
            durationMs: 333,
            fps: 30,
            landmarkFrames: frames,
            events: [],
          },
        }}
      />
    );

    fireEvent(getByTestId('replay-stage'), 'layout', {
      nativeEvent: { layout: { width: 360, height: 480 } },
    });

    expect(getByText('POSE SYNCED (1/10)')).toBeTruthy();

    // Verify AngleExplorer detections are rendered
    expect(getByText('Torso')).toBeTruthy();

    // Tap Left Knee joint hit target on the skeleton overlay
    const kneeTarget = getByLabelText('Inspect left_knee');
    fireEvent.press(kneeTarget);

    expect(getByText('Left Knee Flexion')).toBeTruthy();
    expect(getByText('35°–45°')).toBeTruthy();
  });
});
