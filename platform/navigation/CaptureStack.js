/**
 * @fileoverview Capture flow stack navigator (AngleSelect -> SetupGuide -> Capture -> Manual -> Analysis -> Results).
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AngleSelectScreen, SetupGuideScreen, CaptureScreen } from '../../domains/capture';
import { ManualScreen } from '../../domains/manual';
import { AnalysisScreen } from '../../domains/biomechanics';
import { ScoreScreen } from '../../domains/scoring';
import { CoachingScreen } from '../../domains/coaching';
import { ReplayScreen } from '../../domains/replay';
import { ReportPreviewScreen, ReportShareScreen } from '../../domains/reporting';

const Stack = createNativeStackNavigator();

export function CaptureStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AngleSelect" component={AngleSelectScreen} />
      <Stack.Screen name="SetupGuide" component={SetupGuideScreen} />
      <Stack.Screen name="Capture" component={CaptureScreen} />
      <Stack.Screen name="Manual" component={ManualScreen} />
      <Stack.Screen name="Analysis" component={AnalysisScreen} />
      <Stack.Screen name="Score" component={ScoreScreen} />
      <Stack.Screen name="Coaching" component={CoachingScreen} />
      <Stack.Screen name="Replay" component={ReplayScreen} />
      <Stack.Screen name="ReportPreview" component={ReportPreviewScreen} />
      <Stack.Screen name="ReportShare" component={ReportShareScreen} />
    </Stack.Navigator>
  );
}

export default CaptureStack;
