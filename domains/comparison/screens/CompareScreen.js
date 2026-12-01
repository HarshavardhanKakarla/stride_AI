/**
 * @fileoverview Side-by-side Run A vs Run B comparison dashboard.
 */

import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeScreen, Text, useTheme } from '../../../platform/design';
import { SyncedPlayback } from '../components/SyncedPlayback';
import { ScoreComparison } from '../components/ScoreComparison';
import { AngleComparison } from '../components/AngleComparison';
import { JointComparison } from '../components/JointComparison';
import { SymmetryComparison } from '../components/SymmetryComparison';
import { useComparison } from '../hooks/useComparison';

export function CompareScreen({ route }) {
  const { spacing } = useTheme();
  const { runAId, runBId } = route?.params || {};
  const { dataA, dataB, isLoading } = useComparison(runAId, runBId);

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.lg, gap: spacing.md }]}>
        <Text variant="h1">Run A vs Run B</Text>

        {isLoading ? (
          <Text variant="body" color="secondary">Loading comparison...</Text>
        ) : (
          <>
            <SyncedPlayback
              videoUriA={dataA?.run?.videoUri}
              videoUriB={dataB?.run?.videoUri}
            />

            <ScoreComparison
              scoreA={dataA?.run?.overallScore ?? 0}
              scoreB={dataB?.run?.overallScore ?? 0}
            />

            <AngleComparison
              metricsA={dataA?.analysis?.metrics}
              metricsB={dataB?.analysis?.metrics}
            />

            <JointComparison
              metricsA={dataA?.analysis?.metrics}
              metricsB={dataB?.analysis?.metrics}
            />

            <SymmetryComparison
              symmetryA={dataA?.analysis?.metrics?.symmetry?.overallSymmetry ?? 0}
              symmetryB={dataB?.analysis?.metrics?.symmetry?.overallSymmetry ?? 0}
            />
          </>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
});

export default CompareScreen;

