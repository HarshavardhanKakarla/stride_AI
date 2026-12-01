import { estimateCadence, getStepFrequency, smoothCadence } from '../cadenceEstimator';
import { GaitEventType } from '../../../contracts/GaitEventContract';

describe('cadenceEstimator', () => {
  test('estimateCadence computes 180 spm from 333.33ms step intervals', () => {
    const events = [
      { type: GaitEventType.LEFT_FOOT_CONTACT, timestampMs: 0 },
      { type: GaitEventType.RIGHT_FOOT_CONTACT, timestampMs: 333.33 },
      { type: GaitEventType.LEFT_FOOT_CONTACT, timestampMs: 666.67 },
      { type: GaitEventType.RIGHT_FOOT_CONTACT, timestampMs: 1000 },
    ];
    expect(estimateCadence(events)).toBe(180);
  });

  test('estimateCadence returns 0 when insufficient contacts', () => {
    expect(estimateCadence([])).toBe(0);
    expect(estimateCadence([{ type: GaitEventType.LEFT_FOOT_CONTACT, timestampMs: 0 }])).toBe(0);
  });

  test('getStepFrequency returns steps per second in Hz', () => {
    const contacts = [{ timestampMs: 0 }, { timestampMs: 500 }, { timestampMs: 1000 }];
    expect(getStepFrequency(contacts)).toBe(2);
  });

  test('smoothCadence applies moving average smoothing', () => {
    const smoothed = smoothCadence([170, 190, 170], 3);
    expect(smoothed[1]).toBe(177);
  });
});

