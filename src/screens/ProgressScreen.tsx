import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {
  BadgeCheck,
  FileText,
  FlaskConical,
  Plus,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n/I18nContext';
import { useResponsive } from '../utils/responsive';
import { AmberGlassCard, GlassCard, ScreenCanvas } from '../components/LiquidGlass';

export function ProgressScreen() {
  const { state, setModal } = useApp();
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { horizontalPadding } = useResponsive();
  const [range, setRange] = useState<'week' | 'month' | 'year'>('month');

  // Dynamic monthly spend from real bottles
  const monthlySpend = state.supplements.reduce((acc, s) => {
    if (s.frequency === 'as_needed' || s.paused || s.initialStock <= 0) return acc;
    const dosesPerMonth = s.frequency === 'cycle_5_2' ? 22 : 30;
    const costPerUnit = s.bottlePrice / s.initialStock;
    return acc + costPerUnit * s.doseCount * dosesPerMonth;
  }, 0);

  const avgCostPerDose =
    monthlySpend > 0 ? monthlySpend / Math.max(1, state.supplements.length * 25) : 0.19;

  const adherencePct = range === 'week' ? 95 : range === 'year' ? 89 : 92;

  const handleGeneratePdf = async () => {
    const rows = state.supplements
      .map(
        (s) =>
          `<tr><td>${s.name}</td><td>${s.dosage}</td><td>${s.time}</td><td>${s.stock}/${s.initialStock}</td></tr>`
      )
      .join('');
    const html = `
      <html><body style="font-family: -apple-system, sans-serif; padding: 28px; color: #13241C;">
        <h1 style="color:#2A684B;">AuraVital — ${t.progress.pdfTitle}</h1>
        <p>${state.settings.profileName} · ${new Date().toLocaleDateString()}</p>
        <table border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse: collapse; border-color: #D5E2DA;">
          <tr style="background:#EFF5F1;"><th>Suplemento</th><th>Dosis</th><th>Horario</th><th>Stock</th></tr>
          ${rows}
        </table>
        <p style="margin-top:24px; font-size:12px; color:#5F6C64;">${t.settings.disclaimer}</p>
      </body></html>
    `;

    try {
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
        return;
      }
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert('PDF', uri);
      }
    } catch {
      // ignore if user cancels print sheet
    }
  };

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
        <View>
          <Text style={[styles.headerSub, { color: colors.textMuted }]}>
            {t.progress.headerSub}
          </Text>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            {t.progress.title}
          </Text>
        </View>

        {/* Range Switcher */}
        <GlassCard style={styles.rangeBar}>
          {(
            [
              { id: 'week', label: t.progress.week },
              { id: 'month', label: t.progress.month },
              { id: 'year', label: t.progress.year },
            ] as const
          ).map((r) => {
            const active = range === r.id;
            return (
              <Pressable
                key={r.id}
                onPress={() => setRange(r.id)}
                style={[
                  styles.rangeBtn,
                  active && { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.rangeText,
                    { color: active ? colors.textInverse : colors.textMuted },
                  ]}
                >
                  {r.label}
                </Text>
              </Pressable>
            );
          })}
        </GlassCard>

        {/* Adherence Heatmap Card */}
        <GlassCard style={styles.adherenceCard}>
          <View style={styles.adhTop}>
            <View>
              <Text style={[styles.cardLabel, { color: colors.textMuted }]}>
                {t.progress.adherenceTitle}
              </Text>
              <View style={styles.adhRow}>
                <Text style={[styles.bigNum, { color: colors.textPrimary }]}>
                  {adherencePct}%
                </Text>
                <View
                  style={[
                    styles.deltaPill,
                    { backgroundColor: colors.sagePillBg },
                  ]}
                >
                  <Text
                    style={[styles.deltaText, { color: colors.sagePillText }]}
                  >
                    {t.progress.vsPrevMonth}
                  </Text>
                </View>
              </View>
            </View>
            <BadgeCheck size={24} color={colors.primary} />
          </View>

          <View style={styles.heatmap}>
            {state.adherenceHistory.map((lvl, idx) => {
              const alpha = lvl === 3 ? 1 : lvl === 2 ? 0.58 : 0.22;
              return (
                <View
                  key={idx}
                  style={[
                    styles.heatCell,
                    {
                      backgroundColor: colors.primary,
                      opacity: alpha,
                    },
                  ]}
                />
              );
            })}
          </View>
        </GlassCard>

        {/* 2-Column Bento: Energy Pulse + Monthly Spend */}
        <View style={styles.twoCol}>
          <GlassCard style={styles.metricCard}>
            <Text style={[styles.cardLabel, { color: colors.textMuted }]}>
              {t.progress.energyPulse}
            </Text>
            <Text style={[styles.metricVal, { color: colors.primary }]}>
              +24%
            </Text>
            <Svg width="100%" height={42} viewBox="0 0 120 42">
              <Path
                d="M4 34 C 24 30, 38 24, 56 24 C 76 24, 92 12, 114 8"
                fill="none"
                stroke={colors.primary}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <Circle cx="114" cy="8" r="4" fill="#D9A75B" />
            </Svg>
          </GlassCard>

          <GlassCard style={styles.metricCard}>
            <Text style={[styles.cardLabel, { color: colors.textMuted }]}>
              {t.progress.monthlySpend}
            </Text>
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>
              ${monthlySpend.toFixed(2)}
            </Text>
            <Text style={[styles.costSub, { color: colors.amberPillText }]}>
              ${avgCostPerDose.toFixed(2)} {t.cabinet.perDose}
            </Text>
            <View style={styles.barsRow}>
              {[0.38, 0.65, 0.55, 1].map((h, i) => (
                <View
                  key={i}
                  style={[
                    styles.spendBar,
                    {
                      height: 10 + h * 18,
                      backgroundColor: '#D4A259',
                      opacity: 0.3 + i * 0.23,
                    },
                  ]}
                />
              ))}
            </View>
          </GlassCard>
        </View>

        {/* Biomarkers Card */}
        <GlassCard style={styles.bioCard}>
          <View style={styles.bioHeader}>
            <View style={styles.bioLeft}>
              <View
                style={[styles.bioIcon, { backgroundColor: colors.sagePillBg }]}
              >
                <FlaskConical size={18} color={colors.sagePillText} />
              </View>
              <View>
                <Text style={[styles.bioTitle, { color: colors.textPrimary }]}>
                  {t.progress.biomarkersTitle}
                </Text>
                <Text style={[styles.bioSub, { color: colors.textMuted }]}>
                  {state.biomarkers[0]
                    ? `${state.biomarkers[0].name}: ${state.biomarkers[0].value} ${state.biomarkers[0].unit}`
                    : '—'}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => setModal({ name: 'biomarkerEditor' })}
              style={[styles.addBioBtn, { backgroundColor: colors.amberPillBg }]}
            >
              <Plus size={14} color={colors.amberPillText} />
              <Text style={[styles.addBioText, { color: colors.amberPillText }]}>
                {t.common.pro}
              </Text>
            </Pressable>
          </View>

          <View style={styles.bioList}>
            {state.biomarkers.map((b) => (
              <View
                key={b.id}
                style={[styles.bioRow, { borderTopColor: colors.divider }]}
              >
                <Text style={[styles.bioName, { color: colors.textPrimary }]}>
                  {b.name}
                </Text>
                <Text style={[styles.bioValue, { color: colors.primary }]}>
                  {b.value} {b.unit} · {t.progress[b.status]}
                </Text>
              </View>
            ))}
          </View>
        </GlassCard>

        {/* Export Medical PDF Card */}
        <AmberGlassCard style={styles.pdfCard}>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[styles.pdfTitle, { color: colors.textPrimary }]}>
              {t.progress.pdfTitle}
            </Text>
            <Text style={[styles.pdfSub, { color: colors.amberBannerSub }]}>
              {t.progress.pdfSub}
            </Text>
          </View>
          <Pressable
            onPress={handleGeneratePdf}
            style={[styles.pdfBtn, { backgroundColor: colors.primary }]}
          >
            <FileText size={14} color={colors.textInverse} />
            <Text style={[styles.pdfBtnText, { color: colors.textInverse }]}>
              {t.progress.pdfCta}
            </Text>
          </Pressable>
        </AmberGlassCard>
      </ScrollView>
    </ScreenCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 13 },
  headerSub: { fontSize: 12.5, fontWeight: '500' },
  headerTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  rangeBar: { flexDirection: 'row', padding: 4, borderRadius: 999 },
  rangeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'center',
  },
  rangeText: { fontSize: 12.5, fontWeight: '700' },
  adherenceCard: { padding: 16, gap: 14 },
  adhTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  cardLabel: { fontSize: 12, fontWeight: '600' },
  adhRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  bigNum: { fontSize: 30, fontWeight: '800', letterSpacing: -0.8 },
  deltaPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  deltaText: { fontSize: 11, fontWeight: '700' },
  heatmap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  heatCell: {
    width: '12.4%',
    height: 14,
    borderRadius: 999,
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  metricCard: { flex: 1, padding: 14, gap: 6 },
  metricVal: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
  costSub: { fontSize: 11, fontWeight: '600' },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    marginTop: 4,
    height: 30,
  },
  spendBar: { flex: 1, borderRadius: 6 },
  bioCard: { padding: 15, gap: 12 },
  bioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bioLeft: { flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1 },
  bioIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bioTitle: { fontSize: 14, fontWeight: '700' },
  bioSub: { fontSize: 11.5, marginTop: 1 },
  addBioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  addBioText: { fontSize: 10.5, fontWeight: '800' },
  bioList: { gap: 0 },
  bioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 9,
    marginTop: 9,
    borderTopWidth: 1,
  },
  bioName: { fontSize: 12.5, fontWeight: '600' },
  bioValue: { fontSize: 12.5, fontWeight: '700' },
  pdfCard: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  pdfTitle: { fontSize: 14.5, fontWeight: '800' },
  pdfSub: { fontSize: 11.5, lineHeight: 16 },
  pdfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  pdfBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
