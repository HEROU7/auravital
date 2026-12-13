import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ArrowLeft,
  Check,
  Luggage,
  Minus,
  Plus,
  ShoppingCart,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n/I18nContext';
import { useResponsive } from '../utils/responsive';
import {
  AmberGlassCard,
  GlassCard,
  PrimaryButton,
  ScreenCanvas,
} from '../components/LiquidGlass';

export function TravelRestockScreen({
  initialTab,
}: {
  initialTab: 'travel' | 'restock';
}) {
  const {
    state,
    setModal,
    setTravelDays,
    toggleTravelExtraDay,
    togglePackedItem,
    restockUrgentItems,
  } = useApp();
  const { colors } = useTheme();
  const { t, tr } = useI18n();
  const insets = useSafeAreaInsets();
  const { horizontalPadding } = useResponsive();

  const [tab, setTab] = useState<'travel' | 'restock'>(initialTab);

  const activeRoutine = state.supplements.filter(
    (s) => s.frequency !== 'as_needed' && !s.paused
  );
  const effectiveDays = state.travelDays + (state.travelExtraDay ? 1 : 0);

  const packingItems = activeRoutine.map((s) => {
    const activeDays =
      s.frequency === 'cycle_5_2'
        ? Math.max(1, Math.round((effectiveDays * 5) / 7))
        : effectiveDays;
    const needed = activeDays * s.doseCount;
    return {
      sup: s,
      needed,
      packed: state.packedIds.includes(s.id),
    };
  });

  const totalDoses = packingItems.reduce((acc, item) => acc + item.needed, 0);
  const packedCount = packingItems.filter((i) => i.packed).length;

  const urgentItems = state.supplements.filter(
    (s) => s.stock <= s.lowStockThreshold
  );
  const estimatedCost = urgentItems.reduce((sum, s) => sum + s.bottlePrice, 0);

  return (
    <ScreenCanvas>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 12, 22),
            paddingBottom: Math.max(insets.bottom + 30, 36),
            paddingHorizontal: horizontalPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Row */}
        <View style={styles.headerRow}>
          <GlassCard style={styles.circleBtn} onPress={() => setModal(null)}>
            <ArrowLeft size={20} color={colors.textPrimary} />
          </GlassCard>
          <View
            style={[styles.proBadge, { backgroundColor: colors.amberPillBg }]}
          >
            <Text style={[styles.proBadgeText, { color: colors.amberPillText }]}>
              {t.travel.badge}
            </Text>
          </View>
        </View>

        {/* Segmented Control */}
        <GlassCard style={styles.segmented}>
          <Pressable
            onPress={() => setTab('travel')}
            style={[
              styles.segBtn,
              tab === 'travel' && { backgroundColor: colors.primary },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.segText,
                {
                  color:
                    tab === 'travel' ? colors.textInverse : colors.textMuted,
                },
              ]}
            >
              {t.travel.tabTravel}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('restock')}
            style={[
              styles.segBtn,
              tab === 'restock' && { backgroundColor: colors.primary },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.segText,
                {
                  color:
                    tab === 'restock' ? colors.textInverse : colors.textMuted,
                },
              ]}
            >
              {tr(t.travel.tabRestock, { n: urgentItems.length })}
            </Text>
          </Pressable>
        </GlassCard>

        {tab === 'travel' ? (
          <>
            {/* Trip Duration Stepper */}
            <GlassCard style={styles.stepperCard}>
              <View style={styles.stepperTop}>
                <Text style={[styles.stepperLabel, { color: colors.textMuted }]}>
                  {t.travel.tripDuration}
                </Text>
                <Pressable
                  onPress={toggleTravelExtraDay}
                  style={[
                    styles.extraPill,
                    {
                      backgroundColor: state.travelExtraDay
                        ? colors.sagePillBg
                        : colors.inputBg,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.extraText,
                      {
                        color: state.travelExtraDay
                          ? colors.sagePillText
                          : colors.textMuted,
                      },
                    ]}
                  >
                    {t.travel.extraDay}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.stepperRow}>
                <Pressable
                  onPress={() => setTravelDays(state.travelDays - 1)}
                  style={[
                    styles.roundControl,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.glassBorder,
                    },
                  ]}
                >
                  <Minus size={19} color={colors.textPrimary} />
                </Pressable>

                <View style={styles.daysCenter}>
                  <Text style={[styles.daysBig, { color: colors.textPrimary }]}>
                    {state.travelDays} {t.common.days}
                  </Text>
                  <Text style={[styles.daysSub, { color: colors.textMuted }]}>
                    {tr(t.travel.summaryLine, {
                      doses: totalDoses,
                      bottles: packingItems.length,
                    })}
                  </Text>
                </View>

                <Pressable
                  onPress={() => setTravelDays(state.travelDays + 1)}
                  style={[
                    styles.roundControl,
                    { backgroundColor: colors.primary, borderWidth: 0 },
                  ]}
                >
                  <Plus size={19} color={colors.textInverse} />
                </Pressable>
              </View>
            </GlassCard>

            {/* Packing Checklist */}
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              {t.travel.packingTitle}
            </Text>

            <View style={styles.listGap}>
              {packingItems.map(({ sup, needed, packed }) => (
                <GlassCard
                  key={sup.id}
                  style={styles.checkCard}
                  onPress={() => togglePackedItem(sup.id)}
                >
                  <View style={styles.checkLeft}>
                    <View
                      style={[
                        styles.checkCircle,
                        packed
                          ? { backgroundColor: colors.checkDoneBg, borderWidth: 0 }
                          : {
                              borderWidth: 1.8,
                              borderColor: colors.checkTodoBorder,
                            },
                      ]}
                    >
                      {packed ? (
                        <Check
                          size={14}
                          color={colors.checkDoneIcon}
                          strokeWidth={3}
                        />
                      ) : null}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.itemTitle, { color: colors.textPrimary }]}
                        numberOfLines={1}
                      >
                        {sup.name}
                      </Text>
                      <Text style={[styles.itemSub, { color: colors.textMuted }]}>
                        {sup.dosage}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.qtyBadge,
                      {
                        backgroundColor:
                          sup.doseCount > 1
                            ? colors.amberPillBg
                            : colors.sagePillBg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.qtyText,
                        {
                          color:
                            sup.doseCount > 1
                              ? colors.amberPillText
                              : colors.sagePillText,
                        },
                      ]}
                    >
                      {needed} {sup.unitLabel}
                    </Text>
                  </View>
                </GlassCard>
              ))}
            </View>

            <PrimaryButton
              label={tr(t.travel.confirmPacking, {
                done: packedCount,
                total: packingItems.length,
              })}
              icon={<Luggage size={18} color={colors.textInverse} />}
              onPress={() => setModal(null)}
              style={{ marginTop: 8 }}
            />
          </>
        ) : (
          /* RESTOCK TAB */
          <>
            <AmberGlassCard style={styles.costHero}>
              <View>
                <Text
                  style={[styles.costLabel, { color: colors.amberPillText }]}
                >
                  {t.travel.estimatedCost}
                </Text>
                <Text style={[styles.costBig, { color: colors.textPrimary }]}>
                  ${estimatedCost.toFixed(2)}
                </Text>
              </View>
              <View
                style={[
                  styles.urgentPill,
                  {
                    backgroundColor: colors.isDark
                      ? 'rgba(255,255,255,0.12)'
                      : 'rgba(255,255,255,0.85)',
                  },
                ]}
              >
                <Text
                  style={[styles.urgentText, { color: colors.amberPillText }]}
                >
                  {tr(t.travel.urgentBottles, { n: urgentItems.length })}
                </Text>
              </View>
            </AmberGlassCard>

            {urgentItems.length === 0 ? (
              <GlassCard style={styles.okCard}>
                <Text style={[styles.okText, { color: colors.primary }]}>
                  {t.travel.nothingToRestock}
                </Text>
              </GlassCard>
            ) : (
              <>
                <View style={styles.listGap}>
                  {urgentItems.map((sup) => (
                    <GlassCard key={sup.id} style={styles.checkCard}>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.itemTitle,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {sup.name}
                        </Text>
                        <Text
                          style={[
                            styles.itemSub,
                            { color: colors.amberPillText, fontWeight: '600' },
                          ]}
                        >
                          {tr(t.today.lowStockRemaining, { n: sup.stock })}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.priceVal,
                          { color: colors.textPrimary },
                        ]}
                      >
                        ${sup.bottlePrice.toFixed(2)}
                      </Text>
                    </GlassCard>
                  ))}
                </View>

                <PrimaryButton
                  label={t.travel.markBought}
                  icon={<ShoppingCart size={18} color={colors.textInverse} />}
                  onPress={() => {
                    restockUrgentItems();
                  }}
                  style={{ marginTop: 8 }}
                />
                <Text style={[styles.hintText, { color: colors.textMuted }]}>
                  {t.travel.restockHint}
                </Text>
              </>
            )}
          </>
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
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  proBadgeText: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.4 },
  segmented: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 999,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 999,
    alignItems: 'center',
  },
  segText: { fontSize: 12, fontWeight: '700' },
  stepperCard: { padding: 16, gap: 14 },
  stepperTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperLabel: { fontSize: 12, fontWeight: '600' },
  extraPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  extraText: { fontSize: 11, fontWeight: '700' },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roundControl: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daysCenter: { alignItems: 'center' },
  daysBig: { fontSize: 28, fontWeight: '800', fontVariant: ['tabular-nums'] },
  daysSub: { fontSize: 12, marginTop: 2 },
  sectionTitle: { fontSize: 15, fontWeight: '800', paddingLeft: 2 },
  listGap: { gap: 10 },
  checkCard: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  checkLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: { fontSize: 14, fontWeight: '700' },
  itemSub: { fontSize: 11.5, marginTop: 2 },
  qtyBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  qtyText: { fontSize: 11.5, fontWeight: '700' },
  costHero: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  costLabel: { fontSize: 11.5, fontWeight: '700' },
  costBig: { fontSize: 28, fontWeight: '800', marginTop: 2 },
  urgentPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  urgentText: { fontSize: 11.5, fontWeight: '700' },
  priceVal: { fontSize: 15, fontWeight: '800' },
  okCard: { padding: 24, alignItems: 'center' },
  okText: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
  hintText: { fontSize: 11.5, textAlign: 'center' },
});
