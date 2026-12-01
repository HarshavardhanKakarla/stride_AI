/**
 * @fileoverview Elevated Card container primitive.
 */

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/useTheme';

/**
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {() => void} [props.onPress]
 * @param {boolean} [props.elevated=false]
 * @param {'none'|'sm'|'md'|'lg'} [props.padding='lg']
 * @param {import('react-native').ViewStyle} [props.style]
 */
export function Card({
  children,
  onPress,
  elevated = false,
  padding = 'lg',
  style,
  testID,
}) {
  const { colors, radii, shadows, spacing } = useTheme();

  const cardStyle = [
    styles.base,
    {
      backgroundColor: elevated ? colors.surfaceElevated : colors.surface,
      borderColor: colors.border,
      borderRadius: radii.lg,
      padding: spacing[padding] ?? spacing.lg,
    },
    elevated ? shadows.md : shadows.sm,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed ? styles.pressed : null]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View testID={testID} style={cardStyle}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.88,
  },
});

export default Card;

