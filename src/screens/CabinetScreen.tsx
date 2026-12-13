import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ChevronRight,
  Luggage,
  PauseCircle,
  ShoppingBag,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n/I18nContext';
import { useResponsive } from '../utils/responsive';
import { AmberGlassCard, GlassCard, PrimaryButton, ScreenCanvas } from '../components/LiquidGlass';
import { DoseIcon3D } from '../components/DoseIcons';

const TRAVEL_IMAGE = require('../../assets/images/travel-case.jpg');
const EMPTY_IMAGE = require('../../assets/images/empty-bottle.jpg');

export function CabinetScreen() {
  const { state, setModal } = useApp();
  const { colors } = useTheme();
  const { t, tr } = useI18n();
  const insets = useSafeAreaInsets();
  const { horizontalPadding } = useResponsive();
  const [filter, setFilter] = useState<'all' | 'low' | 'paused'>('all');

  const lowCount = state.supplements.filter(
    (s) => s.stock <= s.lowStockThreshold
  ).length;

  const filtered = state.supplements.filter((s) => {
    if (filter === 'low') return s.stock <= s.lowStockThreshold;
    if (filter === 'paused') return s.paused;
    return true;
  });

  return (
    <ScreenCanvas>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 12, 22),
            paddingBottom: Math.max(insets.bottom + 98, 110),
            paddingHorizontal: horizontalPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.headerSub, { color: colors.textMuted }]}>
              {t.cabinet.headerSub}
            </Text>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              {t.cabinet.title}
            </Text>
          </View>

          <Pressable
            onPress={() => setModal({ name: 'travel', initialTab: 'restock' })}
            style={[
              styles.restockPill,
              {
                backgroundColor: colors.amberPillBg,
                borderColor: colors.amberBannerBorder,
              },
            ]}
          >
            <ShoppingBag size={14} color={colors.amberPillText} strokeWidth={2.2} />
            <Text
              numberOfLines={1}
              style={[styles.restockText, { color: colors.amberPillText }]}
            >
              {tr(t.cabinet.restockBtn, { n: lowCount })}
            </Text>
          </Pressable>
        </View>

        {/* Modo Viaje Studio Hero Card */}
        <AmberGlassCard
          style={styles.travelCard}
          onPress={() => setModal({ name: 'travel', initialTab: 'travel' })}
        >
          <View style={styles.travelTextCol}>
            <View
              style={[
                styles.travelBadge,
                { backgroundColor: colors.isDark ? 'rgba(226,179,98,0.18)' : 'rgba(255,255,255,0.75)' },
              ]}
            >
              <Luggage size={11} color={colors.amberPillText} />
              <Text style={[styles.travelBadgeText, { color: colors.amberPillText }]}>
                {t.cabinet.travelCardTag}
              </Text>
            </View>
            <Text style={[styles.travelTitle, { color: colors.textPrimary }]}>
              {t.cabinet.travelCardTitle}
            </Text>
            <Text style={[styles.travelSub, { color: colors.amberBannerSub }]}>
              {t.cabinet.travelCardSub}
            </Text>
            <View style={[styles.travelCta, { backgroundColor: colors.primary }]}>
              <Text
                style={[styles.travelCtaText, { color: colors.textInverse }]}
              >
                {t.cabinet.travelCardCta}
              </Text>
              <ChevronRight size={13} color={colors.textInverse} />
            </View>
          </View>
          <Image source={TRAVEL_IMAGE} style={styles.travelImg} />
        </AmberGlassCard>

        {/* Filter Chips */}
        <View style={styles.filterRow}>
          {(
            [
              { id: 'all', label: t.cabinet.filterAll },
              { id: 'low', label: `${t.cabinet.filterLow} (${lowCount})` },
              { id: 'paused', label: t.cabinet.filterPaused },
            ] as const
          ).map((chip) => {
            const active = filter === chip.id;
            return (
              <Pressable
                key={chip.id}
                onPress={() => setFilter(chip.id)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.primary : colors.glassBg,
                    borderColor: active ? colors.primary : colors.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    {
                      color: active ? colors.textInverse : colors.textSecondary,
                    },
                  ]}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Inventory List or Studio Empty State */}
        {filtered.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Image source={EMPTY_IMAGE} style={styles.emptyImg} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              {t.cabinet.emptyTitle}
            </Text>
            <Text style={[styles.emptySub, { color: colors.textMuted }]}>
              {t.cabinet.emptySub}
            </Text>
            <PrimaryButton
              label={t.cabinet.emptyCta}
              onPress={() => setModal({ name: 'editor' })}
              style={{ width: '100%', marginTop: 6 }}
            />
          </GlassCard>
        ) : (
          <View style={styles.listGap}>
            {filtered.map((sup) => {
              const isLow = sup.stock <= sup.lowStockThreshold;
              const ratio = Math.min(
                1,
                sup.stock / Math.max(1, sup.initialStock)
              );
              const costPerDose =
                sup.initialStock > 0
                  ? (sup.bottlePrice / sup.initialStock) * sup.doseCount
                  : 0;
              return (
                <GlassCard
                  key={sup.id}
                  style={styles.itemCard}
                  onPress={() =>
                    setModal({ name: 'detail', supplementId: sup.id })
                  }
                >
                  <View style={styles.itemTop}>
                    <View style={styles.itemLeft}>
                      <DoseIcon3D form={sup.form} color={sup.color} size={38} />
                      <View style={{ flex: 1 }}>
                        <View style={styles.nameRow}>
                          <Text
                            style={[styles.itemName, { color: colors.textPrimary }]}
                            numberOfLines={1}
                          >
                            {sup.name}
                          </Text>
                          {sup.paused ? (
                            <PauseCircle size={14} color={colors.amberPillText} />
                          ) : null}
                        </View>
                        <Text style={[styles.itemMeta, { color: colors.textMuted }]}>
                          {sup.dosage} · {t.cabinet.expires} {sup.expiryDate}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.priceCol}>
                      <Text style={[styles.stockNum, { color: isLow ? colors.amberPillText : colors.primary }]}>
                        {sup.stock}/{sup.initialStock}
                      </Text>
                      <Text style={[styles.costSmall, { color: colors.textMuted }]}>
                        ${costPerDose.toFixed(2)} {t.cabinet.perDose}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.barTrack,
                      { backgroundColor: colors.inputBg },
                    ]}
                  >
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.max(6, ratio * 100)}%`,
                          backgroundColor: isLow ? '#D79A3F' : colors.primary,
                        },
                      ]}
                    />
                  </View>
                </GlassCard>
              );
            })}
          </View>
        )}
      </ScrollView>
    </ScreenCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 13 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerSub: { fontSize: 12.5, fontWeight: '500' },
  headerTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  restockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    flexShrink: 0,
  },
  restockText: { fontSize: 12, fontWeight: '700' },
  travelCard: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  travelTextCol: { flex: 1, gap: 5 },
  travelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  travelBadgeText: { fontSize: 9.5, fontWeight: '800', letterSpacing: 0.4 },
  travelTitle: { fontSize: 16, fontWeight: '800' },
  travelSub: { fontSize: 11.5, lineHeight: 16 },
  travelCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 4,
  },
  travelCtaText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '700' },
  travelImg: {
    width: 96,
    height: 96,
    borderRadius: 16,
  },
  filterRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: { fontSize: 12, fontWeight: '700' },
  listGap: { gap: 10 },
  itemCard: { padding: 14, gap: 10 },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  itemName: { fontSize: 14.5, fontWeight: '700', flexShrink: 1 },
  itemMeta: { fontSize: 11.5, marginTop: 2 },
  priceCol: { alignItems: 'flex-end' },
  stockNum: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  costSmall: { fontSize: 10.5, marginTop: 1 },
  barTrack: { height: 6, borderRadius: 999, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999 },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  emptyImg: { width: 120, height: 120, borderRadius: 24 },
  emptyTitle: { fontSize: 17, fontWeight: '800', textAlign: 'center' },
  emptySub: { fontSize: 12.5, textAlign: 'center', lineHeight: 18 },
});
