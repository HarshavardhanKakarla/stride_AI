/**
 * @fileoverview Themed Button primitive with press animation and variant support.
 */

import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * @param {object} props
 * @param {string} props.title
 * @param {() => void} [props.onPress]
 * @param {'primary'|'secondary'|'ghost'|'danger'|'accent'} [props.variant='primary']
 * @param {'sm'|'md'|'lg'} [props.size='md']
 * @param {boolean} [props.disabled=false]
 * @param {boolean} [props.loading=false]
 * @param {boolean} [props.fullWidth=false]
 * @param {React.ReactNode} [props.leftIcon]
 * @param {import('react-native').ViewStyle} [props.style]
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  style,
  testID,
}) {
  const { colors, radii, spacing } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled && !loading) {
      scale.value = withTiming(0.97, { duration: 90 });
    }
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 120 });
  };

  const variantStyles = {
    primary: {
      bg: colors.primary,
      border: colors.primary,
      text: '#FFFFFF',
    },
    accent: {
      bg: colors.accent,
      border: colors.accent,
      text: '#FFFFFF',
    },
    secondary: {
      bg: colors.surfaceSubtle,
      border: colors.border,
      text: colors.textPrimary,
    },
    ghost: {
      bg: 'transparent',
      border: 'transparent',
      text: colors.primary,
    },
    danger: {
      bg: colors.critical,
      border: colors.critical,
      text: '#FFFFFF',
    },
  };

  const sizeStyles = {
    sm: { paddingVertical: spacing.xs + 2, paddingHorizontal: spacing.md, minHeight: 36 },
    md: { paddingVertical: spacing.sm + 4, paddingHorizontal: spacing.lg, minHeight: 46 },
    lg: { paddingVertical: spacing.md + 4, paddingHorizontal: spacing.xl, minHeight: 54 },
  };

  const vStyle = variantStyles[variant] || variantStyles.primary;
  const sStyle = sizeStyles[size] || sizeStyles.md;
  const isDisabled = disabled || loading;

  return (
    <AnimatedPressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.base,
        sStyle,
        {
          backgroundColor: vStyle.bg,
          borderColor: vStyle.border,
          borderRadius: radii.md,
          opacity: isDisabled ? 0.5 : 1,
        },
        fullWidth ? styles.fullWidth : null,
        animatedStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={vStyle.text} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={styles.icon}>{leftIcon}</View> : null}
          <Text
            variant={size === 'sm' ? 'bodySmall' : 'h4'}
            style={{ color: vStyle.text, fontWeight: '600' }}
          >
            {title}
          </Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
});

export default Button;

