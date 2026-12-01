/**
 * @fileoverview Summary card for a single analyzed run in History.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, Badge, useTheme } from '../../../platform/design';
import { getScoreColor } from '../../../engine/scoring/normalization';

export function RunCard({ run, onPress }) {
  const { spacing } = useTheme();
  if (!run) return null;

  const score = run.overallScore ?? 0;
  const dateStr = run.createdAt ? new Date(run.createdAt).toLocaleDateString() : 'Recent';
  const durationSec = run.durationMs ? `${Math.round(run.durationMs / 1000)}s` : '—';

  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <View style={styles.badges}>
            <Badge label={(run.cameraAngle || 'side').toUpperCase()} variant="info" />
            <Text variant="caption" color="muted" style={{ marginLeft: spacing.sm }}>
              {dateStr} • {durationSec}
            </Text>
          </View>
          <Text variant="h4" style={{ marginTop: spacing.xs }} numberOfLines={1}>
            {run.title || 'Running Form Session'}
          </Text>
        </View>

        <View style={styles.scoreBox}>
          <Text variant="metricValue" style={{ color: getScoreColor(score), fontSize: 26 }}>
            {score}
          </Text>
          <Text variant="caption" color="muted">
            SCORE
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreBox: {
    alignItems: 'center',
    minWidth: 56,
  },
});

export default RunCard;

