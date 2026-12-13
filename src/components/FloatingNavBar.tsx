import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BriefcaseMedical,
  CalendarDays,
  Plus,
  Settings,
  TrendingUp,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n/I18nContext';
import { useResponsive } from '../utils/responsive';
import { RootTab } from '../types/models';

export function FloatingNavBar({
  activeTab,
  onSelectTab,
  onPressAdd,
}: {
  activeTab: RootTab;
  onSelectTab: (tab: RootTab) => void;
  onPressAdd: () => void;
}) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { horizontalPadding, contentMaxWidth } = useResponsive();

  const renderTab = (
    tab: RootTab,
    label: string,
    IconComponent: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>
  ) => {
    const active = activeTab === tab;
    const color = active ? colors.navIconActive : colors.navIconIdle;
    return (
      <Pressable
        key={tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        onPress={() => onSelectTab(tab)}
        style={({ pressed }) => [styles.tabBtn, pressed && styles.pressed]}
      >
        <IconComponent size={20} color={color} strokeWidth={active ? 2.2 : 1.8} />
        <Text
          numberOfLines={1}
          style={[
            styles.tabLabel,
            { color, fontWeight: active ? '700' : '600' },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          paddingBottom: Math.max(insets.bottom, 12),
          paddingHorizontal: Math.max(12, horizontalPadding - 4),
        },
      ]}
    >
      <View
        style={[
          styles.pill,
          {
            maxWidth: contentMaxWidth,
            width: '100%',
            backgroundColor: colors.navBg,
            borderColor: colors.navBorder,
            shadowColor: colors.shadowColor,
          },
          Platform.OS === 'web'
            ? ({
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
              } as unknown as ViewStyle)
            : null,
        ]}
      >
        {renderTab('today', t.nav.today, CalendarDays)}
        {renderTab('cabinet', t.nav.cabinet, BriefcaseMedical)}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.editor.newTitle}
          onPress={onPressAdd}
          style={({ pressed }) => [styles.plusTouch, pressed && styles.pressed]}
        >
          <LinearGradient
            colors={[colors.primaryGradientStart, colors.primaryGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[
              styles.plusCircle,
              { shadowColor: colors.primaryGradientEnd },
            ]}
          >
            <Plus size={23} color={colors.textInverse} strokeWidth={2.5} />
          </LinearGradient>
        </Pressable>

        {renderTab('progress', t.nav.progress, TrendingUp)}
        {renderTab('settings', t.nav.settings, Settings)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 40,
  },
  pill: {
    height: 64,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: -0.1,
  },
  plusTouch: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.34,
    shadowRadius: 14,
    elevation: 6,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.95 }],
  },
});
