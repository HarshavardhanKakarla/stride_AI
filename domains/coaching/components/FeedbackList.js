/**
 * @fileoverview List of coaching feedback cards.
 */

import React from 'react';
import { View } from 'react-native';
import { Text, useTheme } from '../../../platform/design';
import { FeedbackCard } from './FeedbackCard';

export function FeedbackList({ items = [], onInspectFrame }) {
  const { spacing } = useTheme();

  if (!items.length) {
    return (
      <Text variant="body" color="secondary" align="center">
        No coaching observations for this filter.
      </Text>
    );
  }

  return (
    <View style={{ gap: spacing.md }}>
      {items.map((item, idx) => (
        <FeedbackCard
          key={`${item.id || 'fb'}-${idx}`}
          item={item}
          onInspectFrame={onInspectFrame}
        />
      ))}
    </View>
  );
}

export default FeedbackList;

