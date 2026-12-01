import {
  isInitialContact,
  isMaxKneeDrive,
  isMaxHipExtension,
  detectKeyFrames,
} from '../keyFrameDetector';
import { GaitEventType } from '../../../contracts/GaitEventContract';
const { generatePatternData, PATTERNS } = require('../../../scripts/generate-test-data');

describe('keyFrameDetector', () => {
  test('isInitialContact matches contact event frameIndex', () => {
    const events = [{ frameIndex: 10, type: GaitEventType.LEFT_FOOT_CONTACT }];
    expect(isInitialContact({ frameIndex: 10 }, events)).toBe(true);
    expect(isInitialContact({ frameIndex: 11 }, events)).toBe(false);
  });

  test('isMaxKneeDrive and isMaxHipExtension return booleans cleanly on missing frames', () => {
    expect(isMaxKneeDrive(null, null, null)).toBe(false);
    expect(isMaxHipExtension(null, null, null)).toBe(false);
  });

  test('detectKeyFrames identifies initial_contact frames from gait events', () => {
    const data = generatePatternData(PATTERNS.IDEAL_RUNNER, { frameCount: 30 });
    const frames = data.frames.map((f) => ({ ...f, timestampMs: f.timestamp }));
    const events = [
      { frameIndex: 5, type: GaitEventType.LEFT_FOOT_CONTACT },
      { frameIndex: 15, type: GaitEventType.RIGHT_FOOT_CONTACT },
    ];

    const keyFrames = detectKeyFrames(frames, events);
    const contacts = keyFrames.filter((k) => k.reason === 'initial_contact');
    expect(contacts).toHaveLength(2);
    expect(contacts.map((c) => c.frameIndex)).toEqual([5, 15]);
  });
});

