/**
 * @fileoverview Real-time setup validation checklist overlay.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Badge, Text, useTheme } from '../../../platform/design';

export function SetupValidator({ validation }) {
  const { colors, radii, spacing } = useTheme();
  if (!validation) return null;

  const checks = [
    { label: 'Full Body Visible', ok: validation.fullBodyVisible },
    { label: 'Distance (3–5m)', ok: validation.distanceOk },
    { label: 'Lighting', ok: validation.lightingOk },
  ];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.overlay,
          borderRadius: radii.md,
          padding: spacing.sm,
        },
      ]}
    >
      <View style={styles.row}>
        {checks.map((c) => (
          <Badge
            key={c.label}
            label={`${c.ok ? '✓' : '•'} ${c.label}`}
            variant={c.ok ? 'positive' : 'warning'}
            style={styles.badge}
          />
        ))}
      </View>
      {validation.warnings?.length > 0 ? (
        <Text variant="caption" color="warning" style={styles.warningText}>
          {validation.warnings[0]}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    marginRight: 4,
  },
  warningText: {
    marginTop: 6,
  },
});

export default SetupValidator;

