/**
 * @fileoverview StrideAI vector brand emblem and wordmark component.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Text } from './Text';
import { useTheme } from '../theme/useTheme';

/**
 * @param {object} props
 * @param {number} [props.size=32]
 * @param {boolean} [props.showWordmark=false]
 * @param {boolean} [props.showTagline=false]
 */
export function BrandLogo({ size = 32, showWordmark = false, showTagline = false }) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.badge,
          {
            width: size,
            height: size,
            borderRadius: Math.round(size * 0.28),
            backgroundColor: '#12141E',
            borderColor: colors.border,
          },
        ]}
      >
        <Svg width={size * 0.78} height={size * 0.78} viewBox="0 0 64 64">
          {/* Kinetic stride wave */}
          <Path
            d="M8 50 L23 50 L36 41 L56 41"
            stroke="#10B981"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Motion trails */}
          <Line x1="8" y1="22" x2="21" y2="22" stroke="#3B82F6" strokeWidth="2.8" strokeLinecap="round" opacity="0.7" />
          <Line x1="6" y1="30" x2="18" y2="30" stroke="#10B981" strokeWidth="2.8" strokeLinecap="round" opacity="0.7" />
          {/* Runner kinematic skeleton */}
          <Line x1="30" y1="33" x2="36" y2="20" stroke="#3B82F6" strokeWidth="4.4" strokeLinecap="round" />
          <Path d="M30 33 L43 31 L40 44" stroke="#38BDF8" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M30 33 L22 41 L13 48" stroke="#3B82F6" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M36 20 L27 23 L22 28" stroke="#3B82F6" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M36 20 L44 23 L49 18" stroke="#38BDF8" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Head & joint telemetry nodes */}
          <Circle cx="40" cy="12" r="4.5" fill="#F8FAFC" stroke="#3B82F6" strokeWidth="2" />
          <Circle cx="36" cy="20" r="2.3" fill="#F8FAFC" />
          <Circle cx="30" cy="33" r="2.8" fill="#10B981" />
          <Circle cx="43" cy="31" r="2.5" fill="#10B981" />
        </Svg>
      </View>

      {showWordmark ? (
        <View style={styles.wordmarkWrap}>
          <View style={styles.titleRow}>
            <Text variant="h3" style={{ letterSpacing: -0.4 }}>
              Stride
            </Text>
            <Text variant="h3" style={{ color: colors.primary, letterSpacing: -0.4 }}>
              AI
            </Text>
          </View>
          {showTagline ? (
            <Text variant="caption" color="muted" style={styles.tagline}>
              Biomechanics Lab
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  wordmarkWrap: {
    marginLeft: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tagline: {
    marginTop: -2,
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});

export default BrandLogo;

