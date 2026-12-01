import { sampleKeyFrames, selectRepresentativeFrames } from '../frameSampler';
import { GaitEventType } from '../../../contracts/GaitEventContract';

describe('frameSampler', () => {
  test('sampleKeyFrames prioritizes gait event frames and respects maxFrames', () => {
    const frames = Array.from({ length: 50 }, (_, i) => ({ frameIndex: i }));
    const events = [
      { frameIndex: 7, type: GaitEventType.LEFT_FOOT_CONTACT },
      { frameIndex: 23, type: GaitEventType.RIGHT_FOOT_CONTACT },
    ];

    const sampled = sampleKeyFrames(frames, events, 10);
    expect(sampled.length).toBeLessThanOrEqual(10);
    const indices = sampled.map((f) => f.frameIndex);
    expect(indices).toContain(7);
    expect(indices).toContain(23);
  });

  test('selectRepresentativeFrames picks one frame per unique event type', () => {
    const frames = Array.from({ length: 30 }, (_, i) => ({ frameIndex: i }));
    const events = [
      { frameIndex: 4, type: GaitEventType.LEFT_FOOT_CONTACT },
      { frameIndex: 14, type: GaitEventType.LEFT_FOOT_CONTACT },
      { frameIndex: 9, type: GaitEventType.RIGHT_FOOT_CONTACT },
    ];

    const reps = selectRepresentativeFrames(frames, events);
    expect(reps).toHaveLength(2);
    expect(reps[0].frame.frameIndex).toBe(4);
    expect(reps[1].frame.frameIndex).toBe(9);
  });
});

