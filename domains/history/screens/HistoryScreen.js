/**
 * @fileoverview History screen listing past analyzed runs with filter, trends, and compare actions.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeScreen, Text, IconButton, Button, useTheme } from '../../../platform/design';
import { RunList } from '../components/RunList';
import { useRunHistory } from '../hooks/useRunHistory';

const FILTERS = ['all', 'side', 'front', 'rear'];

export function HistoryScreen({ navigation }) {
  const { spacing } = useTheme();
  const { runs, filterAngle, isLoading, setFilterAngle, refresh } = useRunHistory();

  return (
    <SafeScreen style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
      <View style={styles.header}>
        <Text variant="h1">Run History</Text>
        <View style={styles.headerActions}>
          <Button
            title="Trends"
            size="sm"
            variant="secondary"
            onPress={() => navigation?.navigate('Trends')}
          />
          <Button
            title="Compare"
            size="sm"
            onPress={() => navigation?.navigate('CompareSelect')}
          />
        </View>
      </View>

      <View style={[styles.filterRow, { marginVertical: spacing.md }]}>
        {FILTERS.map((f) => (
          <IconButton
            key={f}
            icon={f.toUpperCase()}
            active={filterAngle === f}
            onPress={() => setFilterAngle(f)}
            size={34}
          />
        ))}
      </View>

      <RunList
        runs={runs}
        refreshing={isLoading}
        onRefresh={refresh}
        onSelectRun={(run) =>
          navigation?.navigate('Replay', {
            runId: run.id,
            videoUri: run.videoUri,
          })
        }
        onStartFirstRun={() => navigation?.navigate('RecordTab')}
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
});

export default HistoryScreen;

