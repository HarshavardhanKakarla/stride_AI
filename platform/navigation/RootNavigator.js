/**
 * @fileoverview Top-level NavigationContainer wrapping TabNavigator.
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useTheme } from '../design';
import { buildNavigationTheme } from './navigationTheme';
import { TabNavigator } from './TabNavigator';

export function RootNavigator() {
  const theme = useTheme();
  const navTheme = buildNavigationTheme(theme);

  return (
    <NavigationContainer theme={navTheme}>
      <TabNavigator />
    </NavigationContainer>
  );
}

export default RootNavigator;

