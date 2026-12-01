/**
 * @fileoverview Standalone Analysis stack navigator (Analysis -> Score -> Coaching -> Replay -> Report).
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AnalysisScreen } from '../../domains/biomechanics';
import { ScoreScreen } from '../../domains/scoring';
import { CoachingScreen } from '../../domains/coaching';
import { ReplayScreen } from '../../domains/replay';
import { ReportPreviewScreen, ReportShareScreen } from '../../domains/reporting';

const Stack = createNativeStackNavigator();

export function AnalysisStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Analysis" component={AnalysisScreen} />
      <Stack.Screen name="Score" component={ScoreScreen} />
      <Stack.Screen name="Coaching" component={CoachingScreen} />
      <Stack.Screen name="Replay" component={ReplayScreen} />
      <Stack.Screen name="ReportPreview" component={ReportPreviewScreen} />
      <Stack.Screen name="ReportShare" component={ReportShareScreen} />
    </Stack.Navigator>
  );
}

export default AnalysisStack;

