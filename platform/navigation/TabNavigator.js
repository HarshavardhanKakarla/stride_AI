/**
 * @fileoverview Bottom tab navigator with vector icons (Record, History, Manual, Settings).
 */

import React from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { CaptureStack } from './CaptureStack';
import { HistoryStack } from './HistoryStack';
import { ManualScreen } from '../../domains/manual';
import { BrandLogo, SafeScreen, Text, Card, Button, useTheme } from '../design';
import { cleanupOrphanedFiles } from '../filesystem';

const Tab = createBottomTabNavigator();

function SettingsScreen({ navigation }) {
  const { colors, spacing, isDark, toggleTheme } = useTheme();

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.lg, gap: spacing.md }]}>
        <BrandLogo size={36} showWordmark showTagline />

        <Text variant="h2" style={{ marginTop: spacing.xs }}>
          Settings
        </Text>

        <Card>
          <View style={styles.row}>
            <View style={styles.iconLabel}>
              <Ionicons name="moon-outline" size={20} color={colors.primary} style={{ marginRight: 12 }} />
              <View>
                <Text variant="h4">Dark Telemetry Theme</Text>
                <Text variant="caption" color="secondary">
                  High-contrast lab display
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ true: colors.primary }}
            />
          </View>
        </Card>

        <Card onPress={() => navigation?.navigate('ManualTab')}>
          <View style={styles.row}>
            <View style={styles.iconLabel}>
              <Ionicons name="book-outline" size={20} color={colors.accent} style={{ marginRight: 12 }} />
              <View>
                <Text variant="h4">Athlete & Coach Manual</Text>
                <Text variant="caption" color="secondary">
                  Camera setup, scoring & replay guide
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
        </Card>

        <Card>
          <View style={styles.iconLabel}>
            <Ionicons name="folder-outline" size={20} color={colors.textSecondary} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text variant="h4">On-Device Storage</Text>
              <Text variant="caption" color="secondary">
                Runs, landmarks, and PDFs are stored offline
              </Text>
            </View>
          </View>
          <View style={{ marginTop: spacing.md }}>
            <Button
              title="Clean Temporary Cache"
              variant="secondary"
              size="sm"
              onPress={() => cleanupOrphanedFiles()}
              fullWidth
            />
          </View>
        </Card>

        <Card>
          <Text variant="h4">StrideAI v1.0.0</Text>
          <Text variant="caption" color="muted" style={{ marginTop: 4 }}>
            Offline-First Running Biomechanics Platform
          </Text>
        </Card>
      </ScrollView>
    </SafeScreen>
  );
}

const TAB_ICONS = {
  RecordTab: { active: 'videocam', inactive: 'videocam-outline' },
  HistoryTab: { active: 'pulse', inactive: 'pulse-outline' },
  ManualTab: { active: 'book', inactive: 'book-outline' },
  SettingsTab: { active: 'settings', inactive: 'settings-outline' },
};

export function TabNavigator() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ focused, color, size }) => {
          const cfg = TAB_ICONS[route.name] || { active: 'ellipse', inactive: 'ellipse-outline' };
          return <Ionicons name={focused ? cfg.active : cfg.inactive} size={size} color={color} />;
        },
      })}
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
        name="ManualTab"
        component={ManualScreen}
        options={{ title: 'Manual', tabBarLabel: 'Manual' }}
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
  iconLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default TabNavigator;
