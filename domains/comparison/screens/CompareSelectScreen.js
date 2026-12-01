/**
 * @fileoverview Screen to select two recorded runs (Run A and Run B) for comparison.
 */

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeScreen, Text, Button, useTheme } from '../../../platform/design';
import { useRunHistory, RunCard } from '../../history';
import { useComparisonStore } from '../store/comparisonStore';

export function CompareSelectScreen({ navigation }) {
  const { colors, spacing } = useTheme();
  const { runs } = useRunHistory();
  const runAId = useComparisonStore((s) => s.runAId);
  const runBId = useComparisonStore((s) => s.runBId);
  const setRunAId = useComparisonStore((s) => s.setRunAId);
  const setRunBId = useComparisonStore((s) => s.setRunBId);

  const handleTapRun = (id) => {
    if (!runAId || (runAId && runBId)) {
      setRunAId(id);
      setRunBId(null);
    } else if (id !== runAId) {
      setRunBId(id);
    }
  };

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}>
        <Text variant="h1">Compare Runs</Text>
        <Text variant="bodySmall" color="secondary" style={{ marginTop: 4, marginBottom: spacing.md }}>
          Select Run A and Run B to compare biomechanics side-by-side.
        </Text>

        <View style={{ gap: spacing.xs }}>
          {runs.map((run) => {
            const isA = run.id === runAId;
            const isB = run.id === runBId;
            return (
              <View
                key={run.id}
                style={{
                  borderWidth: isA || isB ? 2 : 0,
                  borderColor: isA ? colors.primary : isB ? colors.accent : 'transparent',
                  borderRadius: 18,
                }}
              >
                <RunCard run={run} onPress={() => handleTapRun(run.id)} />
              </View>
            );
          })}
        </View>

        <View style={{ marginTop: spacing.lg }}>
          <Button
            title="Compare Selected Runs"
            disabled={!runAId || !runBId}
            onPress={() => navigation?.navigate('Compare', { runAId, runBId })}
            fullWidth
            size="lg"
          />
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
});

export default CompareSelectScreen;

