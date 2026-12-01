/**
 * @fileoverview AI Coaching feedback screen with category filter pills and corrective drills.
 */

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeScreen, Text, IconButton, useTheme } from '../../../platform/design';
import { FeedbackList } from '../components/FeedbackList';
import { DrillSuggestion } from '../components/DrillSuggestion';
import { useCoachingFeedback } from '../hooks/useCoachingFeedback';

const CATEGORIES = ['all', 'footStrike', 'stability', 'efficiency', 'symmetry', 'posture'];

export function CoachingScreen({ navigation, route }) {
  const { spacing } = useTheme();
  const routeFeedback = route?.params?.feedback || null;
  const { feedback, drills, selectedCategory, setSelectedCategory } =
    useCoachingFeedback(routeFeedback);

  const handleInspectFrame = (frameIndex) => {
    navigation?.navigate('Replay', {
      runId: route?.params?.runId,
      initialFrame: frameIndex,
    });
  };

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}>
        <Text variant="h1">AI Coach</Text>
        <Text variant="bodySmall" color="secondary" style={{ marginTop: 4, marginBottom: spacing.md }}>
          Explainable, data-driven recommendations linked to your stride
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: spacing.lg }}
        >
          <View style={styles.filterRow}>
            {CATEGORIES.map((cat) => (
              <IconButton
                key={cat}
                icon={cat === 'all' ? 'All' : cat}
                active={selectedCategory === cat}
                onPress={() => setSelectedCategory(cat)}
                size={36}
              />
            ))}
          </View>
        </ScrollView>

        <FeedbackList items={feedback} onInspectFrame={handleInspectFrame} />

        {drills.length > 0 ? (
          <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
            <Text variant="h3">Recommended Corrective Drills</Text>
            {drills.map((d) => (
              <DrillSuggestion key={d.id} drill={d} />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
});

export default CoachingScreen;

