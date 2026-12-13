import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n/I18nContext';
import { useResponsive } from '../utils/responsive';
import { GlassCard, ScreenCanvas } from '../components/LiquidGlass';
import { Biomarker, Habit } from '../types/models';

function SheetHeader({
  title,
  onCancel,
  onSave,
}: {
  title: string;
  onCancel: () => void;
  onSave: () => void;
}) {
  const { colors } = useTheme();
  const { t } = useI18n();
  return (
    <View style={styles.topBar}>
      <Pressable onPress={onCancel} hitSlop={10}>
        <Text style={[styles.cancel, { color: colors.textMuted }]}>{t.common.cancel}</Text>
      </Pressable>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Pressable onPress={onSave} style={[styles.save, { backgroundColor: colors.primary }]}>
        <Text style={[styles.saveText, { color: colors.textInverse }]}>
          {t.common.save}
        </Text>
      </Pressable>
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
  numeric,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  numeric?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <GlassCard style={styles.field}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, { color: colors.textPrimary }]}
      />
    </GlassCard>
  );
}

export function HabitEditorScreen() {
  const { addHabit, setModal } = useApp();
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { horizontalPadding } = useResponsive();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [type, setType] = useState<Habit['type']>('check');
  const [target, setTarget] = useState('8');

  const save = () => {
    const n = Math.max(1, parseInt(target, 10) || 1);
    addHabit({
      title: title.trim() || t.habits.newHabit,
      subtitle: note.trim() || '—',
      type,
      targetValue: type === 'timer' ? n * 60 : type === 'counter' ? n : 1,
      durationSeconds: type === 'timer' ? n * 60 : undefined,
      icon: type === 'counter' ? 'water' : type === 'timer' ? 'stretch' : 'sparkle',
    });
    setModal(null);
  };

  const types: { id: Habit['type']; label: string }[] = [
    { id: 'check', label: t.habits.typeCheck },
    { id: 'counter', label: t.habits.typeCounter },
    { id: 'timer', label: t.habits.typeTimer },
  ];

  return (
    <ScreenCanvas>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 12, 20),
            paddingHorizontal: horizontalPadding,
            paddingBottom: Math.max(insets.bottom + 24, 32),
          },
        ]}
      >
        <SheetHeader title={t.habits.createTitle} onCancel={() => setModal(null)} onSave={save} />
        <Field label={t.habits.habitName} value={title} onChange={setTitle} />
        <Field label={t.habits.habitNote} value={note} onChange={setNote} />
        <GlassCard style={styles.field}>
          <Text style={[styles.label, { color: colors.textMuted }]}>{t.habits.habitType}</Text>
          <View style={styles.row}>
            {types.map((o) => {
              const active = type === o.id;
              return (
                <Pressable
                  key={o.id}
                  onPress={() => setType(o.id)}
                  style={[
                    styles.choice,
                    { backgroundColor: active ? colors.primary : colors.inputBg },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.choiceText,
                      { color: active ? colors.textInverse : colors.textPrimary },
                    ]}
                  >
                    {o.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>
        {type !== 'check' ? (
          <Field
            label={type === 'timer' ? 'Min' : '#'}
            value={target}
            onChange={setTarget}
            numeric
          />
        ) : null}
      </ScrollView>
    </ScreenCanvas>
  );
}

export function BiomarkerEditorScreen() {
  const { addBiomarker, setModal } = useApp();
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { horizontalPadding } = useResponsive();
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('ng/mL');
  const [status, setStatus] = useState<Biomarker['status']>('optimal');

  const save = () => {
    addBiomarker({
      name: name.trim() || 'Biomarker',
      value: parseFloat(value) || 0,
      unit: unit.trim(),
      status,
      date: new Date().toLocaleDateString(),
    });
    setModal(null);
  };

  return (
    <ScreenCanvas>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 12, 20),
            paddingHorizontal: horizontalPadding,
            paddingBottom: Math.max(insets.bottom + 24, 32),
          },
        ]}
      >
        <SheetHeader
          title={t.progress.addBiomarker}
          onCancel={() => setModal(null)}
          onSave={save}
        />
        <Field label={t.progress.biomarkersTitle} value={name} onChange={setName} />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Field label="Valor" value={value} onChange={setValue} numeric />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Unidad" value={unit} onChange={setUnit} />
          </View>
        </View>
        <GlassCard style={styles.field}>
          <View style={styles.row}>
            {(['low', 'optimal', 'high'] as const).map((st) => {
              const active = status === st;
              return (
                <Pressable
                  key={st}
                  onPress={() => setStatus(st)}
                  style={[
                    styles.choice,
                    { backgroundColor: active ? colors.primary : colors.inputBg },
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      { color: active ? colors.textInverse : colors.textPrimary },
                    ]}
                  >
                    {t.progress[st]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>
      </ScrollView>
    </ScreenCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 11 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cancel: { fontSize: 14, fontWeight: '600' },
  title: { fontSize: 16.5, fontWeight: '800' },
  save: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999 },
  saveText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  field: { paddingHorizontal: 15, paddingVertical: 12, gap: 6 },
  label: { fontSize: 11, fontWeight: '600' },
  input: { fontSize: 15.5, fontWeight: '700', paddingVertical: 2 },
  row: { flexDirection: 'row', gap: 8 },
  choice: { flex: 1, paddingVertical: 9, borderRadius: 999, alignItems: 'center' },
  choiceText: { fontSize: 12, fontWeight: '700' },
});
