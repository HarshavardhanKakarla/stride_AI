import {
  detectFootContacts,
  detectToeOffs,
  classifyStanceSwing,
  detectGaitPhases,
} from '../gaitAnalyzer';
import { GaitEventType } from '../../../contracts/GaitEventContract';
const { generatePatternData, PATTERNS } = require('../../../scripts/generate-test-data');

describe('gaitAnalyzer', () => {
  test('detectFootContacts finds local maxima in sinusoidal ankle Y signal', () => {
    // 30fps, ~20-frame period sinusoidal signal
    const signal = Array.from({ length: 60 }, (_, i) => 0.7 + 0.1 * Math.sin((2 * Math.PI * i) / 20));
    const contacts = detectFootContacts(signal, 8);
    expect(contacts.length).toBeGreaterThanOrEqual(2);
    for (const idx of contacts) {
      expect(signal[idx]).toBeGreaterThan(0.75);
    }
  });

  test('detectToeOffs finds toe-off frames following contacts', () => {
    const signal = Array.from({ length: 60 }, (_, i) => 0.7 + 0.1 * Math.sin((2 * Math.PI * i) / 20));
    const contacts = detectFootContacts(signal, 8);
    const toeOffs = detectToeOffs(signal, contacts);
    expect(toeOffs.length).toBe(contacts.length);
    toeOffs.forEach((to, i) => {
      expect(to).toBeGreaterThan(contacts[i]);
    });
  });

  test('detectGaitPhases detects contacts, toe-offs, max knee drive, and peak oscillation', () => {
    const data = generatePatternData(PATTERNS.IDEAL_RUNNER, { frameCount: 90, fps: 30 });
    const frames = data.frames.map((f) => ({ ...f, timestampMs: f.timestamp }));
    const events = detectGaitPhases(frames);

    const types = new Set(events.map((e) => e.type));
    expect(types.has(GaitEventType.LEFT_FOOT_CONTACT) || types.has(GaitEventType.RIGHT_FOOT_CONTACT)).toBe(true);
    expect(types.has(GaitEventType.MAX_KNEE_DRIVE)).toBe(true);
    expect(types.has(GaitEventType.PEAK_VERTICAL_OSCILLATION)).toBe(true);
  });

  test('classifyStanceSwing classifies every frame for left and right sides', () => {
    const data = generatePatternData(PATTERNS.IDEAL_RUNNER, { frameCount: 30 });
    const phases = classifyStanceSwing(data.frames);
    expect(phases).toHaveLength(30);
    expect(['stance', 'swing']).toContain(phases[0].leftPhase);
    expect(['stance', 'swing']).toContain(phases[0].rightPhase);
  });
});

