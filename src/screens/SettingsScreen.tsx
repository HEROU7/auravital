import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Bell,
  Check,
  ChevronRight,
  Fingerprint,
  Globe,
  LockKeyhole,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n/I18nContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { useResponsive } from '../utils/responsive';
import { AmberGlassCard, GlassCard, ScreenCanvas } from '../components/LiquidGlass';
import { DarkVariant, ThemeMode } from '../types/models';

export function SettingsScreen() {
  const { state, updateSettings, setModal, exportBackupString, importBackupString } =
    useApp();
  const { colors } = useTheme();
  const { t, tr } = useI18n();
  const insets = useSafeAreaInsets();
  const { horizontalPadding } = useResponsive();

  const [langOpen, setLangOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');

  const s = state.settings;
  const currentLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === s.language) ?? SUPPORTED_LANGUAGES[0];

  const notify = (msg: string) => {
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      window.alert(msg);
    } else {
      Alert.alert('AuraVital', msg);
    }
  };

  const handleExport = async () => {
    const json = exportBackupString();
    if (Platform.OS === 'web') {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `auravital-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify(t.settings.exportSuccess);
      return;
    }
    try {
      await Share.share({ message: json, title: 'AuraVital backup' });
    } catch {
      // cancelled
    }
  };

  const handleImport = () => {
    const ok = importBackupString(importText.trim());
    setImportOpen(false);
    setImportText('');
    notify(ok ? '✓' : '✕');
  };

  const themes: { id: ThemeMode; label: string }[] = [
    { id: 'light', label: t.settings.light },
    { id: 'dark', label: t.settings.dark },
    { id: 'system', label: t.settings.system },
  ];

  const darkStyles: {
    id: DarkVariant;
    label: string;
    bgSwatch: string;
    accentSwatch: string;
  }[] = [
    {
      id: 'midnight',
      label: t.settings.darkMidnight,
      bgSwatch: '#0E1525',
      accentSwatch: '#64DFC0',
    },
    {
      id: 'obsidian',
      label: t.settings.darkObsidian,
      bgSwatch: '#0D0F13',
      accentSwatch: '#6ED8A2',
    },
    {
      id: 'titanium',
      label: t.settings.darkTitanium,
      bgSwatch: '#171513',
      accentSwatch: '#E3BE82',
    },
  ];

  const Row = ({
    icon,
    iconBg,
    title,
    sub,
    right,
    onPress,
  }: {
    icon: React.ReactNode;
    iconBg: string;
    title: string;
    sub: string;
    right?: React.ReactNode;
    onPress?: () => void;
  }) => (
    <GlassCard style={styles.row} onPress={onPress}>
      <View style={styles.rowLeft}>
        <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>{icon}</View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{title}</Text>
          <Text style={[styles.rowSub, { color: colors.textMuted }]}>{sub}</Text>
        </View>
      </View>
      {right}
    </GlassCard>
  );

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
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.headerSub, { color: colors.textMuted }]}>
              {t.common.localPrivate}
            </Text>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              {t.settings.title}
            </Text>
          </View>
          <View
            style={[
              styles.planPill,
              { backgroundColor: s.isPro ? colors.amberPillBg : colors.sagePillBg },
            ]}
          >
            <Text
              style={[
                styles.planPillText,
                { color: s.isPro ? colors.amberPillText : colors.sagePillText },
              ]}
            >
              {s.isPro ? t.common.proPlan : t.common.freePlan}
            </Text>
          </View>
        </View>

        {/* Profile */}
        <GlassCard style={styles.row} onPress={() => setModal({ name: 'paywall' })}>
          <View style={styles.rowLeft}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={[styles.avatarText, { color: colors.textInverse }]}>
                {s.profileName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                {tr(t.settings.profileLabel, { name: s.profileName })}
              </Text>
              <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                {t.settings.profileSub}
              </Text>
            </View>
          </View>
          <ChevronRight size={19} color={colors.textMuted} />
        </GlassCard>

        {/* Appearance */}
        <GlassCard style={styles.blockCard}>
          <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
            {t.settings.appearance}
          </Text>
          <View style={[styles.segment, { backgroundColor: colors.inputBg }]}>
            {themes.map((th) => {
              const active = s.theme === th.id;
              return (
                <Pressable
                  key={th.id}
                  onPress={() => updateSettings({ theme: th.id })}
                  style={[styles.segBtn, active && { backgroundColor: colors.primary }]}
                >
                  <Text
                    style={[
                      styles.segText,
                      { color: active ? colors.textInverse : colors.textMuted },
                    ]}
                  >
                    {th.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Dark Mode Variant Selector */}
          <Text style={[styles.subSectionLabel, { color: colors.textMuted }]}>
            {t.settings.darkStyleLabel}
          </Text>
          <View style={styles.darkVariantRow}>
            {darkStyles.map((dv) => {
              const active = (s.darkVariant ?? 'midnight') === dv.id;
              return (
                <Pressable
                  key={dv.id}
                  onPress={() => {
                    const patch: { darkVariant: DarkVariant; theme?: ThemeMode } = {
                      darkVariant: dv.id,
                    };
                    if (s.theme === 'light') {
                      patch.theme = 'dark';
                    }
                    updateSettings(patch);
                  }}
                  style={[
                    styles.darkVariantCard,
                    {
                      backgroundColor: active
                        ? dv.id === 'titanium'
                          ? colors.amberPillBg
                          : colors.sagePillBg
                        : colors.inputBg,
                      borderColor: active ? colors.primary : colors.divider,
                    },
                  ]}
                >
                  <View style={styles.swatchPair}>
                    <View
                      style={[
                        styles.swatchDot,
                        {
                          backgroundColor: dv.bgSwatch,
                          borderColor: 'rgba(255,255,255,0.28)',
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.swatchDot,
                        styles.swatchDotOverlap,
                        {
                          backgroundColor: dv.accentSwatch,
                          borderColor: 'rgba(255,255,255,0.35)',
                        },
                      ]}
                    />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.darkVariantLabel,
                      {
                        color: active ? colors.textPrimary : colors.textSecondary,
                      },
                    ]}
                  >
                    {dv.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Language */}
        <Row
          icon={<Globe size={19} color={colors.sagePillText} />}
          iconBg={colors.sagePillBg}
          title={t.settings.language}
          sub={`${currentLang.flag}  ${currentLang.nativeName}`}
          onPress={() => setLangOpen(true)}
          right={<ChevronRight size={19} color={colors.textMuted} />}
        />

        {/* Notifications */}
        <Row
          icon={<Bell size={19} color={colors.sagePillText} />}
          iconBg={colors.sagePillBg}
          title={t.settings.notifications}
          sub={t.settings.notificationsSub}
          right={
            <Switch
              value={s.notificationsEnabled}
              onValueChange={(v) => updateSettings({ notificationsEnabled: v })}
              trackColor={{ false: colors.checkTodoBorder, true: colors.primary }}
              thumbColor="#FFFFFF"
              {...(Platform.OS === 'web'
                ? ({ activeThumbColor: '#FFFFFF' } as Record<string, string>)
                : {})}
            />
          }
        />

        {/* Biometrics */}
        <Row
          icon={<Fingerprint size={19} color={colors.sagePillText} />}
          iconBg={colors.sagePillBg}
          title={t.settings.biometrics}
          sub={t.settings.biometricsSub}
          right={
            <Switch
              value={s.biometricLock}
              onValueChange={(v) => updateSettings({ biometricLock: v })}
              trackColor={{ false: colors.checkTodoBorder, true: colors.primary }}
              thumbColor="#FFFFFF"
              {...(Platform.OS === 'web'
                ? ({ activeThumbColor: '#FFFFFF' } as Record<string, string>)
                : {})}
            />
          }
        />

        {/* Backup */}
        <GlassCard style={styles.blockCard}>
          <View style={styles.rowLeft}>
            <View style={[styles.rowIcon, { backgroundColor: colors.amberPillBg }]}>
              <LockKeyhole size={19} color={colors.amberPillText} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                {t.settings.backupTitle}
              </Text>
              <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                {t.settings.backupSub}
              </Text>
            </View>
          </View>
          <View style={styles.twoBtns}>
            <Pressable
              onPress={handleExport}
              style={[styles.halfBtn, { backgroundColor: colors.sagePillBg }]}
            >
              <Text style={[styles.halfBtnText, { color: colors.sagePillText }]}>
                {t.settings.exportEncrypted}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setImportOpen(true)}
              style={[styles.halfBtn, { backgroundColor: colors.inputBg }]}
            >
              <Text style={[styles.halfBtnText, { color: colors.textPrimary }]}>
                {t.settings.importFile}
              </Text>
            </Pressable>
          </View>
        </GlassCard>

        {/* Pro Banner */}
        {!s.isPro ? (
          <AmberGlassCard
            style={styles.proBanner}
            onPress={() => setModal({ name: 'paywall' })}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.proTitle, { color: colors.textPrimary }]}>
                {t.settings.unlockProTitle}
              </Text>
              <Text style={[styles.rowSub, { color: colors.amberPillText }]}>
                {t.settings.unlockProSub}
              </Text>
            </View>
            <View style={[styles.proBtn, { backgroundColor: colors.primary }]}>
              <Text style={[styles.proBtnText, { color: colors.textInverse }]}>
                {t.settings.seePro}
              </Text>
            </View>
          </AmberGlassCard>
        ) : null}

        <Pressable onPress={() => updateSettings({ hasCompletedOnboarding: false })}>
          <Text style={[styles.linkText, { color: colors.primary }]}>
            {t.settings.replayOnboarding}
          </Text>
        </Pressable>

        <Text style={[styles.disclaimer, { color: colors.textMuted }]}>
          {t.settings.disclaimer}
        </Text>
      </ScrollView>

      {/* Language Picker Sheet */}
      <Modal
        visible={langOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLangOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setLangOpen(false)}>
          <Pressable
            style={[
              styles.sheet,
              {
                backgroundColor: colors.isDark ? colors.glassBgStrong : '#F8FAF8',
                borderColor: colors.glassBorder,
                paddingBottom: Math.max(insets.bottom + 16, 22),
              },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: colors.divider }]} />
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
              {t.settings.language}
            </Text>
            <Text style={[styles.rowSub, { color: colors.textMuted, marginBottom: 8 }]}>
              {t.settings.languageSub}
            </Text>
            {SUPPORTED_LANGUAGES.map((lang) => {
              const active = lang.code === s.language;
              return (
                <Pressable
                  key={lang.code}
                  onPress={() => {
                    updateSettings({ language: lang.code });
                    setLangOpen(false);
                  }}
                  style={[
                    styles.langRow,
                    {
                      backgroundColor: active ? colors.sagePillBg : 'transparent',
                    },
                  ]}
                >
                  <Text style={styles.flag}>{lang.flag}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                      {lang.nativeName}
                    </Text>
                    <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                      {lang.regionLabel}
                    </Text>
                  </View>
                  {active ? <Check size={18} color={colors.primary} strokeWidth={3} /> : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Import Sheet */}
      <Modal
        visible={importOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setImportOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setImportOpen(false)}>
          <Pressable
            style={[
              styles.sheet,
              {
                backgroundColor: colors.isDark ? colors.glassBgStrong : '#F8FAF8',
                borderColor: colors.glassBorder,
                paddingBottom: Math.max(insets.bottom + 16, 22),
              },
            ]}
          >
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
              {t.settings.importFile}
            </Text>
            <TextInput
              value={importText}
              onChangeText={setImportText}
              multiline
              placeholder='{"app":"AuraVital", ...}'
              placeholderTextColor={colors.textMuted}
              style={[
                styles.importInput,
                { color: colors.textPrimary, backgroundColor: colors.inputBg },
              ]}
            />
            <Pressable
              onPress={handleImport}
              style={[styles.importBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.proBtnText, { color: colors.textInverse }]}>
                {t.common.save}
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 12 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSub: { fontSize: 12, fontWeight: '600' },
  headerTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  planPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  planPillText: { fontSize: 11.5, fontWeight: '700' },
  row: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: 14, fontWeight: '700' },
  rowSub: { fontSize: 11.5, marginTop: 1 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  blockCard: { padding: 15, gap: 11 },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 999 },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 999, alignItems: 'center' },
  segText: { fontSize: 12.5, fontWeight: '700' },
  subSectionLabel: { fontSize: 11.5, fontWeight: '600', marginTop: 2 },
  darkVariantRow: { flexDirection: 'row', gap: 8 },
  darkVariantCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 6,
  },
  swatchPair: { flexDirection: 'row', alignItems: 'center' },
  swatchDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
  },
  swatchDotOverlap: { marginLeft: -5 },
  darkVariantLabel: { fontSize: 11, fontWeight: '700' },
  twoBtns: { flexDirection: 'row', gap: 8 },
  halfBtn: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  halfBtnText: { fontSize: 12.5, fontWeight: '700' },
  proBanner: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  proTitle: { fontSize: 14.5, fontWeight: '800' },
  proBtn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999 },
  proBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  linkText: { fontSize: 12.5, fontWeight: '700', textAlign: 'center', marginTop: 4 },
  disclaimer: { fontSize: 11, textAlign: 'center', lineHeight: 16, paddingHorizontal: 8 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5,12,9,0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 520,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    gap: 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 10,
  },
  sheetTitle: { fontSize: 17, fontWeight: '800' },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  flag: { fontSize: 22 },
  importInput: {
    minHeight: 140,
    borderRadius: 16,
    padding: 12,
    fontSize: 12,
    textAlignVertical: 'top',
    marginTop: 8,
  },
  importBtn: {
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 10,
  },
});
