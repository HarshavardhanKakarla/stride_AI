import {
  classifyFootStrike,
  classifyFromAnkleKneeRelation,
  getFootStrikeDistribution,
} from '../footStrikeClassifier';
import { LandmarkIndex } from '../../../contracts/LandmarkContract';
import { GaitEventType } from '../../../contracts/GaitEventContract';
const { createNeutralLandmarks } = require('../../../scripts/generate-test-data');

describe('footStrikeClassifier', () => {
  test('classifyFootStrike distinguishes heel, midfoot, and forefoot', () => {
    const heelPose = createNeutralLandmarks();
    heelPose[LandmarkIndex.LEFT_HEEL].y = 0.90;
    heelPose[LandmarkIndex.LEFT_FOOT_INDEX].y = 0.86;
    expect(classifyFootStrike(heelPose, 'left')).toBe('heel');

    const forefootPose = createNeutralLandmarks();
    forefootPose[LandmarkIndex.LEFT_HEEL].y = 0.85;
    forefootPose[LandmarkIndex.LEFT_FOOT_INDEX].y = 0.89;
    expect(classifyFootStrike(forefootPose, 'left')).toBe('forefoot');

    const midfootPose = createNeutralLandmarks();
    midfootPose[LandmarkIndex.LEFT_HEEL].y = 0.87;
    midfootPose[LandmarkIndex.LEFT_FOOT_INDEX].y = 0.87;
    expect(classifyFootStrike(midfootPose, 'left')).toBe('midfoot');
  });

  test('classifyFromAnkleKneeRelation classifies shin angle patterns', () => {
    expect(classifyFromAnkleKneeRelation({ x: 0.6, y: 0.9 }, { x: 0.5, y: 0.7 }, { x: 0.5, y: 0.5 })).toBe('heel');
    expect(classifyFromAnkleKneeRelation({ x: 0.5, y: 0.9 }, { x: 0.5, y: 0.7 }, { x: 0.5, y: 0.5 })).toBe('forefoot');
  });

  test('getFootStrikeDistribution summarizes dominant strike type', () => {
    const pose = createNeutralLandmarks();
    pose[LandmarkIndex.LEFT_HEEL].y = 0.90;
    pose[LandmarkIndex.LEFT_FOOT_INDEX].y = 0.86;

    const frames = [{ frameIndex: 0, landmarks: pose }];
    const events = [{ type: GaitEventType.LEFT_FOOT_CONTACT, frameIndex: 0, side: 'left' }];
    const dist = getFootStrikeDistribution(frames, events);
    expect(dist.heel).toBe(100);
    expect(dist.dominant).toBe('heel');
  });
});

