/**
 * @fileoverview Themed Text primitive supporting StrideAI typography variants and color tokens.
 */

import React from 'react';
import { Text as RNText } from 'react-native';
import { useTheme } from '../theme/useTheme';

/**
 * @param {object} props
 * @param {'h1'|'h2'|'h3'|'h4'|'body'|'bodySmall'|'caption'|'label'|'metricValue'} [props.variant='body']
 * @param {'primary'|'secondary'|'muted'|'inverse'|'accent'|'positive'|'warning'|'critical'|'info'} [props.color='primary']
 * @param {'left'|'center'|'right'} [props.align]
 * @param {import('react-native').TextStyle} [props.style]
 * @param {React.ReactNode} props.children
 */
export function Text({
  variant = 'body',
  color = 'primary',
  align,
  style,
  children,
  ...rest
}) {
  const { colors, typography } = useTheme();
  const variantStyle = typography[variant] || typography.body;

  const colorMap = {
    primary: colors.textPrimary,
    secondary: colors.textSecondary,
    muted: colors.textMuted,
    inverse: colors.textInverse,
    accent: colors.accent,
    positive: colors.positive,
    warning: colors.warning,
    critical: colors.critical,
    info: colors.info,
    brand: colors.primary,
  };

  const resolvedColor = colorMap[color] || color;

  return (
    <RNText
      style={[
        variantStyle,
        { color: resolvedColor },
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}

export default Text;

