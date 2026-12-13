import React from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeContext';
import { useResponsive } from '../utils/responsive';

export function ScreenCanvas({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const { contentMaxWidth } = useResponsive();

  return (
    <LinearGradient
      colors={[colors.bgTop, colors.bgMid, colors.bgBottom]}
      locations={[0, 0.52, 1]}
      style={[styles.canvasRoot, style]}
    >
      {/* Ambient Radial Orbs (Apple Liquid Glass depth) */}
      <View
        pointerEvents="none"
        style={[
          styles.orbTopRight,
          { backgroundColor: colors.orbMint },
          Platform.OS === 'web'
            ? ({ filter: 'blur(72px)' } as unknown as ViewStyle)
            : null,
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.orbTopLeft,
          { backgroundColor: colors.orbCream },
          Platform.OS === 'web'
            ? ({ filter: 'blur(64px)' } as unknown as ViewStyle)
            : null,
        ]}
      />
      <View style={[styles.centeredShell, { maxWidth: contentMaxWidth }]}>
        {children}
      </View>
    </LinearGradient>
  );
}

export function GlassCard({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const { cardRadius } = useResponsive();

  const cardStyle: StyleProp<ViewStyle> = [
    styles.glassBase,
    {
      borderRadius: cardRadius,
      backgroundColor: colors.glassBg,
      borderColor: colors.glassBorder,
      shadowColor: colors.shadowColor,
    },
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
        } as unknown as ViewStyle)
      : null,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

export function AmberGlassCard({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const { colors } = useTheme();

  const inner = (
    <LinearGradient
      colors={[colors.amberBannerBgStart, colors.amberBannerBgEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.amberBase,
        {
          borderColor: colors.amberBannerBorder,
          shadowColor: colors.shadowColor,
        },
        style,
      ]}
    >
      {children}
    </LinearGradient>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && styles.pressed]}>
        {inner}
      </Pressable>
    );
  }

  return inner;
}

export function PrimaryButton({
  label,
  subLabel,
  onPress,
  icon,
  style,
}: {
  label: string;
  subLabel?: string;
  onPress: () => void;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [pressed && styles.pressed, style]}
    >
      <LinearGradient
        colors={[colors.primaryGradientStart, colors.primaryGradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[
          styles.primaryBtn,
          { shadowColor: colors.primaryGradientEnd },
        ]}
      >
        <View style={styles.primaryBtnRow}>
          {icon}
          <Text style={[styles.primaryBtnText, { color: colors.textInverse }]}>
            {label}
          </Text>
        </View>
        {subLabel ? (
          <Text
            style={[
              styles.primaryBtnSub,
              { color: colors.textInverse, opacity: 0.82 },
            ]}
          >
            {subLabel}
          </Text>
        ) : null}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  canvasRoot: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    overflow: 'hidden',
  },
  centeredShell: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  orbTopRight: {
    position: 'absolute',
    top: -40,
    right: -60,
    width: 280,
    height: 280,
    borderRadius: 140,
    opacity: 0.72,
  },
  orbTopLeft: {
    position: 'absolute',
    top: -60,
    left: -70,
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.75,
  },
  glassBase: {
    borderWidth: 1,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.09,
    shadowRadius: 20,
    elevation: 3,
  },
  amberBase: {
    borderRadius: 18,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 2,
  },
  primaryBtn: {
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 4,
  },
  primaryBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  primaryBtnSub: {
    color: 'rgba(255,255,255,0.84)',
    fontSize: 11.5,
    fontWeight: '500',
    marginTop: 2,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
});
