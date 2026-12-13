import React from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Camera,
  ClipboardList,
  Edit3,
  PauseCircle,
  PlayCircle,
  ShieldAlert,
  Smile,
  Frown,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n/I18nContext';
import { useResponsive } from '../utils/responsive';
import { AmberGlassCard, GlassCard, ScreenCanvas } from '../components/LiquidGlass';
import { DoseIcon3D } from '../components/DoseIcons';
import { ToleranceFeeling } from '../types/models';

export function DetailScreen({ supplementId }: { supplementId: string }) {
  const {
    state,
    setModal,
    togglePauseSupplement,
    setSupplementTolerance,
    updateSupplement,
    deleteSupplement,
  } = useApp();
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { horizontalPadding } = useResponsive();

  const sup = state.supplements.find((s) => s.id === supplementId);
  if (!sup) {
    return null;
  }

  const costPerDose =
    sup.initialStock > 0
      ? (sup.bottlePrice / sup.initialStock) * sup.doseCount
      : 0;

  const pickPhoto = async (field: 'frontPhotoUri' | 'labelPhotoUri') => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (!res.canceled && res.assets?.[0]?.uri) {
        updateSupplement(sup.id, { [field]: res.assets[0].uri });
      }
    } catch {
      // Safe fallback on web/desktop if cancelled
    }
  };

  const confirmDelete = () => {
    if (Platform.OS === 'web') {
      deleteSupplement(sup.id);
      setModal(null);
      return;
    }
    Alert.alert(sup.name, t.detail.confirmDelete, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.common.delete,
        style: 'destructive',
        onPress: () => {
          deleteSupplement(sup.id);
          setModal(null);
        },
      },
    ]);
  };

  const cycleLabel =
    sup.frequency === 'cycle_5_2'
      ? t.detail.cycle52
      : sup.frequency === 'as_needed'
      ? t.detail.asNeededCycle
      : t.detail.dailyCycle;

  const tolerances: { id: ToleranceFeeling; label: string; Icon: typeof Smile }[] = [
    { id: 'good', label: t.detail.feltGood, Icon: Smile },
    { id: 'heavy', label: t.detail.stomachHeavy, Icon: Frown },
    { id: 'energized', label: t.detail.energized, Icon: Sparkles },
  ];

  return (
    <ScreenCanvas>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 12, 22),
            paddingBottom: Math.max(insets.bottom + 28, 36),
            paddingHorizontal: horizontalPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Bar */}
        <View style={styles.headerRow}>
          <GlassCard style={styles.circleBtn} onPress={() => setModal(null)}>
            <ArrowLeft size={20} color={colors.textPrimary} />
          </GlassCard>

          <View style={styles.headerRight}>
            <AmberGlassCard
              style={styles.pausePill}
              onPress={() => togglePauseSupplement(sup.id)}
            >
              {sup.paused ? (
                <PlayCircle size={15} color={colors.amberPillText} />
              ) : (
                <PauseCircle size={15} color={colors.amberPillText} />
              )}
              <Text style={[styles.pauseText, { color: colors.amberPillText }]}>
                {sup.paused ? t.detail.pausedActive : t.detail.pauseMode}
              </Text>
            </AmberGlassCard>

            <GlassCard
              style={styles.circleBtn}
              onPress={() => setModal({ name: 'editor', supplementId: sup.id })}
            >
              <Edit3 size={17} color={colors.textPrimary} />
            </GlassCard>
          </View>
        </View>

        {/* Hero Card */}
        <GlassCard style={styles.heroCard}>
          <View
            style={[
              styles.heroIconWrap,
              {
                backgroundColor: colors.isDark
                  ? 'rgba(255,255,255,0.06)'
                  : '#F3EFE6',
              },
            ]}
          >
            <DoseIcon3D form={sup.form} color={sup.color} size={46} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.heroName, { color: colors.textPrimary }]}>
              {sup.name}
            </Text>
            <Text style={[styles.heroMeta, { color: colors.textMuted }]}>
              {sup.dosage} · {sup.time} · {t.today.stockLabel}: {sup.stock}/
              {sup.initialStock}
            </Text>
            {sup.waitingWindowAvoid ? (
              <View
                style={[
                  styles.avoidBadge,
                  { backgroundColor: colors.coralPillBg },
                ]}
              >
                <Text
                  style={[styles.avoidText, { color: colors.coralPillText }]}
                >
                  {sup.waitingWindowAvoid}
                </Text>
              </View>
            ) : null}
          </View>
        </GlassCard>

        {/* Local Bottle Photos */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.detail.localPhotos}
          </Text>
          <View style={styles.twoCol}>
            <GlassCard
              style={styles.photoCard}
              onPress={() => pickPhoto('frontPhotoUri')}
            >
              {sup.frontPhotoUri ? (
                <Image
                  source={{ uri: sup.frontPhotoUri }}
                  style={styles.photoThumb}
                />
              ) : (
                <View
                  style={[
                    styles.photoIcon,
                    { backgroundColor: colors.sagePillBg },
                  ]}
                >
                  <Camera size={20} color={colors.sagePillText} />
                </View>
              )}
              <Text style={[styles.photoTitle, { color: colors.textPrimary }]}>
                {t.detail.frontBottle}
              </Text>
              <Text style={[styles.photoSub, { color: colors.textMuted }]}>
                {t.detail.frontBottleSub}
              </Text>
            </GlassCard>

            <GlassCard
              style={styles.photoCard}
              onPress={() => pickPhoto('labelPhotoUri')}
            >
              {sup.labelPhotoUri ? (
                <Image
                  source={{ uri: sup.labelPhotoUri }}
                  style={styles.photoThumb}
                />
              ) : (
                <View
                  style={[
                    styles.photoIcon,
                    { backgroundColor: colors.amberPillBg },
                  ]}
                >
                  <ClipboardList size={20} color={colors.amberPillText} />
                </View>
              )}
              <Text style={[styles.photoTitle, { color: colors.textPrimary }]}>
                {t.detail.nutritionTable}
              </Text>
              <Text style={[styles.photoSub, { color: colors.textMuted }]}>
                {t.detail.addPhoto}
              </Text>
            </GlassCard>
          </View>
        </View>

        {/* Cycles & Cost Bento */}
        <View style={styles.twoCol}>
          <GlassCard style={styles.infoCard}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              {t.detail.activeCycles}
            </Text>
            <Text style={[styles.infoVal, { color: colors.textPrimary }]}>
              {cycleLabel}
            </Text>
            <Text style={[styles.infoSub, { color: colors.textMuted }]}>
              {sup.frequency === 'cycle_5_2'
                ? t.detail.cycle52Sub
                : sup.timingLabel}
            </Text>
          </GlassCard>

          <GlassCard style={styles.infoCard}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              {t.detail.costPerDose}
            </Text>
            <Text style={[styles.infoVal, { color: colors.primary }]}>
              ${costPerDose.toFixed(2)}
            </Text>
            <Text style={[styles.infoSub, { color: colors.textMuted }]}>
              {t.detail.bottlePrice} ${sup.bottlePrice.toFixed(2)} · {sup.expiryDate}
            </Text>
          </GlassCard>
        </View>

        {/* Absorption & Missed Dose Rule */}
        <GlassCard style={styles.ruleCard}>
          <View style={styles.ruleHeader}>
            <ShieldAlert size={17} color={colors.primary} />
            <Text style={[styles.ruleTitle, { color: colors.textPrimary }]}>
              {t.detail.absorptionRule}
            </Text>
          </View>
          <Text style={[styles.ruleBody, { color: colors.textSecondary }]}>
            {sup.missedDoseRule}
          </Text>
        </GlassCard>

        {/* Side Effects & Tolerance */}
        <GlassCard style={styles.ruleCard}>
          <View style={styles.tolHeader}>
            <Text style={[styles.ruleTitle, { color: colors.textPrimary }]}>
              {t.detail.toleranceTitle}
            </Text>
            <View
              style={[styles.proMini, { backgroundColor: colors.amberPillBg }]}
            >
              <Text style={[styles.proMiniText, { color: colors.amberPillText }]}>
                {t.common.pro}
              </Text>
            </View>
          </View>
          <View style={styles.chipsWrap}>
            {tolerances.map(({ id, label, Icon }) => {
              const active = sup.tolerance === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => setSupplementTolerance(sup.id, id)}
                  style={[
                    styles.tolChip,
                    {
                      backgroundColor: active ? colors.primary : colors.inputBg,
                    },
                  ]}
                >
                  <Icon
                    size={15}
                    color={active ? colors.textInverse : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.tolText,
                      {
                        color: active
                          ? colors.textInverse
                          : colors.textSecondary,
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Delete Button */}
        <Pressable onPress={confirmDelete} style={styles.deleteBtn}>
          <Trash2 size={15} color={colors.coralPillText} />
          <Text style={[styles.deleteText, { color: colors.coralPillText }]}>
            {t.common.delete}
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 14 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pausePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
  },
  pauseText: { fontSize: 11.5, fontWeight: '700' },
  heroCard: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroName: { fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  heroMeta: { fontSize: 12, lineHeight: 17 },
  avoidBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 2,
  },
  avoidText: { fontSize: 10.5, fontWeight: '700' },
  section: { gap: 8 },
  sectionTitle: { fontSize: 14.5, fontWeight: '700', paddingLeft: 2 },
  twoCol: { flexDirection: 'row', gap: 10 },
  photoCard: {
    flex: 1,
    padding: 15,
    alignItems: 'center',
    gap: 6,
  },
  photoIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoThumb: { width: 54, height: 54, borderRadius: 14 },
  photoTitle: { fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  photoSub: { fontSize: 11, textAlign: 'center' },
  infoCard: { flex: 1, padding: 14, gap: 4 },
  infoLabel: { fontSize: 11, fontWeight: '600' },
  infoVal: { fontSize: 16, fontWeight: '800' },
  infoSub: { fontSize: 11, lineHeight: 15 },
  ruleCard: { padding: 15, gap: 8 },
  ruleHeader: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  ruleTitle: { fontSize: 14, fontWeight: '700' },
  ruleBody: { fontSize: 12.5, lineHeight: 19 },
  tolHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  proMini: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  proMiniText: { fontSize: 9.5, fontWeight: '800' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  tolText: { fontSize: 12, fontWeight: '700' },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  deleteText: { fontSize: 13, fontWeight: '700' },
});
