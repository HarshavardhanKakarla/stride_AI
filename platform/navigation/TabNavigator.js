/**
 * @fileoverview Bottom tab navigator (Record, History, Settings).
 */

import React from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CaptureStack } from './CaptureStack';
import { HistoryStack } from './HistoryStack';
import { SafeScreen, Text, Card, Button, useTheme } from '../design';
import { cleanupOrphanedFiles } from '../filesystem';

const Tab = createBottomTabNavigator();

function SettingsScreen() {
  const { colors, spacing, isDark, toggleTheme } = useTheme();

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.lg, gap: spacing.md }]}>
        <Text variant="h1">Settings</Text>

        <Card>
          <View style={styles.row}>
            <View>
              <Text variant="h4">Dark Mode</Text>
              <Text variant="caption" color="secondary">
                WHOOP / Strava inspired telemetry theme
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ true: colors.primary }}
            />
          </View>
        </Card>

        <Card>
          <Text variant="h4">Storage & Cache</Text>
          <Text variant="bodySmall" color="secondary" style={{ marginTop: 4, marginBottom: spacing.md }}>
            Runs, landmarks, and PDF reports are stored locally on your device.
          </Text>
          <Button
            title="Clean Temporary Cache"
            variant="secondary"
            onPress={() => cleanupOrphanedFiles()}
            fullWidth
          />
        </Card>

        <Card>
          <Text variant="h4">StrideAI v1.0.0</Text>
          <Text variant="caption" color="muted" style={{ marginTop: 4 }}>
            Offline-First Running Biomechanics Platform • Expo SDK 55
          </Text>
        </Card>
      </ScrollView>
    </SafeScreen>
  );
}

export function TabNavigator() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tab.Screen
        name="RecordTab"
        component={CaptureStack}
        options={{ title: 'Record', tabBarLabel: 'Record' }}
      />
      <Tab.Screen
        name="HistoryTab"
        component={HistoryStack}
        options={{ title: 'History', tabBarLabel: 'History' }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{ title: 'Settings', tabBarLabel: 'Settings' }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default TabNavigator;

