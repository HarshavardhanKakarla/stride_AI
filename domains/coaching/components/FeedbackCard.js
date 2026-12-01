/**
 * @fileoverview Individual AI coaching feedback card with severity, message, evidence link, and drill.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from '../../../platform/design';
import { SeverityBadge } from './SeverityBadge';
import { EvidenceLink } from './EvidenceLink';
import { DrillSuggestion } from './DrillSuggestion';

export function FeedbackCard({ item, onInspectFrame }) {
  const { spacing } = useTheme();
  if (!item) return null;

  return (
    <Card elevated={item.severity === 'critical'}>
      <View style={styles.header}>
        <SeverityBadge severity={item.severity} />
        <Text variant="label" color="muted">
          {item.category}
        </Text>
      </View>

      {item.title ? (
        <Text variant="h4" style={{ marginTop: spacing.sm }}>
          {item.title}
        </Text>
      ) : null}

      <Text variant="bodySmall" color="secondary" style={{ marginTop: spacing.xs }}>
        {item.message}
      </Text>

      <EvidenceLink
        evidence={item.evidence}
        frameIndex={item.frameIndex}
        onPress={
          typeof item.frameIndex === 'number' && onInspectFrame
            ? () => onInspectFrame(item.frameIndex)
            : undefined
        }
      />

      {item.drill ? <DrillSuggestion drill={item.drill} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default FeedbackCard;

