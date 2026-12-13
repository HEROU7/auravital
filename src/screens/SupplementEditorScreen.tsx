import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n/I18nContext';
import { useResponsive } from '../utils/responsive';
import { GlassCard, ScreenCanvas } from '../components/LiquidGlass';
import { DoseIcon3D } from '../components/DoseIcons';
import {
  AbsorptionRule,
  FrequencyType,
  SupplementColor,
  SupplementForm,
} from '../types/models';

const COLOR_SWATCHES: { id: SupplementColor; hex: string }[] = [
  { id: 'gold', hex: '#E2B23B' },
  { id: 'sage', hex: '#4F9A73' },
  { id: 'white', hex: '#F4F6F7' },
  { id: 'amber', hex: '#9A6B2F' },
];

export function SupplementEditorScreen({
  supplementId,
}: {
  supplementId?: string;
}) {
  const { state, addSupplement, updateSupplement, setModal } = useApp();
  const { colors } = useTheme();
  const { t, tr } = useI18n();
  const insets = useSafeAreaInsets();
  const { horizontalPadding } = useResponsive();

  const existing = supplementId
    ? state.supplements.find((s) => s.id === supplementId)
    : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [dosage, setDosage] = useState(existing?.dosage ?? '1000 mg · 1 cápsula');
  const [form, setForm] = useState<SupplementForm>(existing?.form ?? 'capsule');
  const [color, setColor] = useState<SupplementColor>(existing?.color ?? 'gold');
  const [frequency, setFrequency] = useState<FrequencyType>(
    existing?.frequency ?? 'daily'
  );
  const [maxSafe, setMaxSafe] = useState(existing?.maxDailyAsNeeded ?? 3);
  const [time, setTime] = useState(existing?.time ?? '08:00');
  const [absorption, setAbsorption] = useState<AbsorptionRule>(
    existing?.absorptionRule ?? 'with_food'
  );
  const [stock, setStock] = useState(String(existing?.stock ?? 60));
  const [expiry, setExpiry] = useState(existing?.expiryDate ?? '10/2027');
  const [price, setPrice] = useState(String(existing?.bottlePrice ?? 24.9));
  const [waitMin, setWaitMin] = useState(
    String(existing?.waitingWindowMinutes ?? 0)
  );
  const [photoUri, setPhotoUri] = useState<string | undefined>(
    existing?.frontPhotoUri
  );

  const forms: { id: SupplementForm; label: string }[] = [
    { id: 'capsule', label: t.editor.capsule },
    { id: 'tablet', label: t.editor.tablet },
    { id: 'dropper', label: t.editor.dropper },
    { id: 'gummy', label: t.editor.gummy },
    { id: 'scoop', label: t.editor.scoop },
  ];

  const handleSave = () => {
    const cleanName = name.trim() || 'Omega 3 Ultra Puro';
    const parsedStock = Math.max(1, parseInt(stock, 10) || 60);
    const parsedPrice = Math.max(0, parseFloat(price) || 19.9);
    const parsedWait = Math.max(0, parseInt(waitMin, 10) || 0);
    const timingLabel =
      absorption === 'fasting'
        ? t.editor.fasting
        : absorption === 'avoid_coffee'
        ? t.editor.avoidCoffee
        : t.editor.withFood;

    const payload = {
      name: cleanName,
      dosage: dosage.trim() || '1 cápsula',
      doseCount: 1,
      unitLabel: form === 'tablet' ? 'tabletas' : 'cápsulas',
      form,
      color,
      frequency,
      maxDailyAsNeeded: frequency === 'as_needed' ? maxSafe : undefined,
      time: frequency === 'as_needed' ? '—' : time || '08:00',
      timingLabel,
      absorptionRule: absorption,
      waitingWindowMinutes: parsedWait > 0 ? parsedWait : undefined,
      waitingWindowAvoid:
        absorption === 'avoid_coffee' ? t.editor.avoidCoffee : undefined,
      stock: parsedStock,
      initialStock: existing ? Math.max(existing.initialStock, parsedStock) : parsedStock,
      lowStockThreshold: Math.max(4, Math.round(parsedStock * 0.15)),
      expiryDate: expiry.trim() || '10/2027',
      bottlePrice: parsedPrice,
      missedDoseRule:
        'Si olvidas una toma, continúa con el horario habitual sin duplicar la dosis.',
      frontPhotoUri: photoUri,
    };

    if (existing) {
      updateSupplement(existing.id, payload);
    } else {
      addSupplement(payload);
    }
    setModal(null);
  };

  const handlePickPhoto = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (!res.canceled && res.assets?.[0]?.uri) {
        setPhotoUri(res.assets[0].uri);
      }
    } catch {
      // ignore
    }
  };

  return (
    <ScreenCanvas>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: Math.max(insets.top + 12, 20),
            paddingHorizontal: horizontalPadding,
          },
        ]}
      >
        <Pressable onPress={() => setModal(null)} hitSlop={10}>
          <Text style={[styles.cancelText, { color: colors.textMuted }]}>
            {t.common.cancel}
          </Text>
        </Pressable>
        <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
          {existing ? t.editor.editTitle : t.editor.newTitle}
        </Text>
        <Pressable
          onPress={handleSave}
          style={[styles.savePill, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.saveText, { color: colors.textInverse }]}>
            {t.common.save}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: Math.max(insets.bottom + 28, 36),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Name */}
        <GlassCard style={styles.fieldCard}>
          <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
            {t.editor.nameLabel}
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t.editor.namePlaceholder}
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { color: colors.textPrimary }]}
          />
        </GlassCard>

        {/* Dosage */}
        <GlassCard style={styles.fieldCard}>
          <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
            {t.editor.dosageLabel}
          </Text>
          <TextInput
            value={dosage}
            onChangeText={setDosage}
            placeholder={t.editor.dosagePlaceholder}
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { color: colors.textPrimary }]}
          />
        </GlassCard>

        {/* Visual Form & Color */}
        <GlassCard style={styles.sectionCard}>
          <View style={styles.previewRow}>
            <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
              {t.editor.formColorLabel}
            </Text>
            <DoseIcon3D form={form} color={color} size={32} />
          </View>

          <View style={styles.formsRow}>
            {forms.map((f) => {
              const active = form === f.id;
              return (
                <Pressable
                  key={f.id}
                  onPress={() => setForm(f.id)}
                  style={[
                    styles.formTile,
                    {
                      backgroundColor: active
                        ? colors.sagePillBg
                        : colors.inputBg,
                      borderColor: active ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <DoseIcon3D form={f.id} color={color} size={24} />
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.formLabel,
                      {
                        color: active
                          ? colors.sagePillText
                          : colors.textSecondary,
                      },
                    ]}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.colorRow}>
            <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
              {t.editor.colorLabel}
            </Text>
            {COLOR_SWATCHES.map((sw) => {
              const active = color === sw.id;
              return (
                <Pressable
                  key={sw.id}
                  onPress={() => setColor(sw.id)}
                  style={[
                    styles.swatchOuter,
                    active && { borderColor: colors.primary, borderWidth: 2 },
                  ]}
                >
                  <View
                    style={[
                      styles.swatchInner,
                      {
                        backgroundColor: sw.hex,
                        borderColor:
                          sw.id === 'white'
                            ? 'rgba(0,0,0,0.14)'
                            : 'transparent',
                      },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Frequency */}
        <GlassCard style={styles.sectionCard}>
          <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
            {t.editor.frequencyLabel}
          </Text>
          <View style={styles.threeCol}>
            {(
              [
                { id: 'daily', label: t.editor.daily },
                { id: 'cycle_5_2', label: t.editor.cycle52 },
                { id: 'as_needed', label: t.editor.asNeeded },
              ] as const
            ).map((opt) => {
              const active = frequency === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setFrequency(opt.id)}
                  style={[
                    styles.pillChoice,
                    {
                      backgroundColor: active ? colors.primary : colors.inputBg,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.pillChoiceText,
                      {
                        color: active ? colors.textInverse : colors.textPrimary,
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {frequency === 'as_needed' ? (
            <View
              style={[
                styles.safeLimitRow,
                { borderTopColor: colors.divider },
              ]}
            >
              <Text style={[styles.safeLabel, { color: colors.textPrimary }]}>
                {t.editor.maxSafe24h}
              </Text>
              <View style={styles.stepper}>
                <Pressable
                  onPress={() => setMaxSafe((m) => Math.max(1, m - 1))}
                  style={[styles.stepBtn, { backgroundColor: colors.inputBg }]}
                >
                  <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>
                    −
                  </Text>
                </Pressable>
                <View
                  style={[
                    styles.maxBadge,
                    { backgroundColor: colors.amberPillBg },
                  ]}
                >
                  <Text
                    style={[styles.maxText, { color: colors.amberPillText }]}
                  >
                    {tr(t.editor.maxTakes, { n: maxSafe })}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setMaxSafe((m) => Math.min(8, m + 1))}
                  style={[styles.stepBtn, { backgroundColor: colors.inputBg }]}
                >
                  <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>
                    +
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </GlassCard>

        {/* Schedule & Absorption */}
        <GlassCard style={styles.sectionCard}>
          <View style={styles.previewRow}>
            <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
              {t.editor.scheduleLabel}
            </Text>
            <TextInput
              value={time}
              onChangeText={setTime}
              style={[
                styles.timeInput,
                {
                  backgroundColor: colors.sagePillBg,
                  color: colors.sagePillText,
                },
              ]}
            />
          </View>
          <View style={styles.threeCol}>
            {(
              [
                { id: 'with_food', label: t.editor.withFood },
                { id: 'fasting', label: t.editor.fasting },
                { id: 'avoid_coffee', label: t.editor.avoidCoffee },
              ] as const
            ).map((opt) => {
              const active = absorption === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setAbsorption(opt.id)}
                  style={[
                    styles.pillChoice,
                    {
                      backgroundColor: active ? colors.primary : colors.inputBg,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.pillChoiceText,
                      {
                        color: active ? colors.textInverse : colors.textPrimary,
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Stock / Expiry / Price / Waiting Window */}
        <View style={styles.twoCol}>
          <GlassCard style={styles.smallField}>
            <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
              {t.editor.initialStock}
            </Text>
            <TextInput
              value={stock}
              onChangeText={setStock}
              keyboardType="numeric"
              style={[styles.smallInput, { color: colors.textPrimary }]}
            />
          </GlassCard>
          <GlassCard style={styles.smallField}>
            <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
              {t.editor.expiry}
            </Text>
            <TextInput
              value={expiry}
              onChangeText={setExpiry}
              style={[styles.smallInput, { color: colors.textPrimary }]}
            />
          </GlassCard>
        </View>

        <View style={styles.twoCol}>
          <GlassCard style={styles.smallField}>
            <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
              {t.editor.price}
            </Text>
            <TextInput
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
              style={[styles.smallInput, { color: colors.textPrimary }]}
            />
          </GlassCard>
          <GlassCard style={styles.smallField}>
            <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
              {t.editor.waitingWindow}
            </Text>
            <TextInput
              value={waitMin}
              onChangeText={setWaitMin}
              keyboardType="numeric"
              style={[styles.smallInput, { color: colors.textPrimary }]}
            />
          </GlassCard>
        </View>

        {/* Local Photo Upload */}
        <Pressable
          onPress={handlePickPhoto}
          style={[
            styles.uploadBtn,
            {
              borderColor: colors.primary,
              backgroundColor: colors.glassBg,
            },
          ]}
        >
          <Camera size={18} color={colors.primary} />
          <Text style={[styles.uploadText, { color: colors.primary }]}>
            {photoUri ? '✓ ' + t.detail.frontBottleSub : t.editor.uploadPhoto}
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenCanvas>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
  cancelText: { fontSize: 14, fontWeight: '600' },
  sheetTitle: { fontSize: 16.5, fontWeight: '800' },
  savePill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  saveText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  scroll: { gap: 11, paddingTop: 4 },
  fieldCard: { paddingHorizontal: 15, paddingVertical: 11, gap: 3 },
  fieldLabel: { fontSize: 11, fontWeight: '600' },
  input: { fontSize: 15.5, fontWeight: '700', paddingVertical: 2 },
  sectionCard: { padding: 14, gap: 11 },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  formsRow: { flexDirection: 'row', gap: 6 },
  formTile: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 4,
  },
  formLabel: { fontSize: 10, fontWeight: '700' },
  colorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  swatchOuter: {
    width: 30,
    height: 30,
    borderRadius: 15,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchInner: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
  },
  threeCol: { flexDirection: 'row', gap: 7 },
  pillChoice: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: 999,
    alignItems: 'center',
  },
  pillChoiceText: { fontSize: 11.5, fontWeight: '700' },
  safeLimitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
  },
  safeLabel: { fontSize: 12, fontWeight: '600', flex: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maxBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  maxText: { fontSize: 11, fontWeight: '700' },
  timeInput: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    minWidth: 66,
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  smallField: { flex: 1, padding: 13, gap: 4 },
  smallInput: { fontSize: 15, fontWeight: '800', paddingVertical: 0 },
  uploadBtn: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 2,
  },
  uploadText: { fontSize: 13, fontWeight: '700' },
});
