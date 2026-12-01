/**
 * @fileoverview History & comparison stack navigator.
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HistoryScreen, TrendsScreen } from '../../domains/history';
import { ReplayScreen } from '../../domains/replay';
import { ScoreScreen } from '../../domains/scoring';
import { CoachingScreen } from '../../domains/coaching';
import { ReportPreviewScreen } from '../../domains/reporting';
import { CompareSelectScreen, CompareScreen } from '../../domains/comparison';

const Stack = createNativeStackNavigator();

export function HistoryStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="History" component={HistoryScreen} />
      <Stack.Screen name="Trends" component={TrendsScreen} />
      <Stack.Screen name="Replay" component={ReplayScreen} />
      <Stack.Screen name="Score" component={ScoreScreen} />
      <Stack.Screen name="Coaching" component={CoachingScreen} />
      <Stack.Screen name="ReportPreview" component={ReportPreviewScreen} />
      <Stack.Screen name="CompareSelect" component={CompareSelectScreen} />
      <Stack.Screen name="Compare" component={CompareScreen} />
    </Stack.Navigator>
  );
}

export default HistoryStack;

