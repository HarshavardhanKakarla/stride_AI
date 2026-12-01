/**
 * @fileoverview Tappable link jumping directly from a feedback item to the evidence frame in Replay.
 */

import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text, useTheme } from '../../../platform/design';

export function EvidenceLink({ evidence, frameIndex, onPress }) {
  const { colors, radii, spacing } = useTheme();
  if (!evidence && frameIndex === null && frameIndex === undefined) return null;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.container,
        {
          backgroundColor: colors.primarySubtle,
          borderRadius: radii.sm,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
        },
      ]}
    >
      <Text variant="caption" style={{ color: colors.primary, fontWeight: '600' }}>
        🔎 {evidence || `Inspect Frame #${frameIndex}`}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
});

export default EvidenceLink;

