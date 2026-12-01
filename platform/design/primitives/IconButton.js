/**
 * @fileoverview Compact IconButton primitive for toolbar and replay controls.
 */

import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

/**
 * @param {object} props
 * @param {React.ReactNode|string} props.icon
 * @param {string} [props.label]
 * @param {() => void} [props.onPress]
 * @param {boolean} [props.active=false]
 * @param {boolean} [props.disabled=false]
 * @param {number} [props.size=42]
 * @param {import('react-native').ViewStyle} [props.style]
 */
export function IconButton({
  icon,
  label,
  onPress,
  active = false,
  disabled = false,
  size = 42,
  style,
  testID,
}) {
  const { colors, radii } = useTheme();

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          minWidth: size,
          height: size,
          borderRadius: radii.md,
          backgroundColor: active ? colors.primarySubtle : colors.surfaceSubtle,
          borderColor: active ? colors.primary : colors.border,
          opacity: disabled ? 0.45 : pressed ? 0.78 : 1,
        },
        style,
      ]}
    >
      {typeof icon === 'string' ? (
        <Text
          variant="bodySmall"
          style={{
            color: active ? colors.primary : colors.textPrimary,
            fontWeight: '700',
          }}
        >
          {icon}
        </Text>
      ) : (
        icon
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
});

export default IconButton;

