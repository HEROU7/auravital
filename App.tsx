import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import { Fingerprint } from 'lucide-react-native';

import { AppProvider, useApp } from './src/context/AppContext';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { I18nProvider, useI18n } from './src/i18n/I18nContext';
import { FloatingNavBar } from './src/components/FloatingNavBar';
import { ScreenCanvas } from './src/components/LiquidGlass';

import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { TodayScreen } from './src/screens/TodayScreen';
import { CabinetScreen } from './src/screens/CabinetScreen';
import { ProgressScreen } from './src/screens/ProgressScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { DetailScreen } from './src/screens/DetailScreen';
import { SupplementEditorScreen } from './src/screens/SupplementEditorScreen';
import { TravelRestockScreen } from './src/screens/TravelRestockScreen';
import { PaywallScreen } from './src/screens/PaywallScreen';
import { BiomarkerEditorScreen, HabitEditorScreen } from './src/screens/SimpleEditors';

function BiometricGate({ children }: { children: React.ReactNode }) {
  const { state } = useApp();
  const { colors } = useTheme();
  const { t } = useI18n();
  const needsLock = state.settings.biometricLock && Platform.OS !== 'web';
  const [unlocked, setUnlocked] = useState(!needsLock);

  const authenticate = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !enrolled) {
        setUnlocked(true);
        return;
      }
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'AuraVital',
      });
      if (res.success) setUnlocked(true);
    } catch {
      setUnlocked(true);
    }
  };

  useEffect(() => {
    if (needsLock && !unlocked) authenticate();
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (unlocked) return <>{children}</>;

  return (
    <ScreenCanvas>
      <View style={styles.lockCenter}>
        <Pressable
          onPress={authenticate}
          style={[styles.lockBtn, { backgroundColor: colors.primary }]}
        >
          <Fingerprint size={34} color={colors.textInverse} />
        </Pressable>
        <Text style={[styles.lockText, { color: colors.textPrimary }]}>
          {t.settings.biometrics}
        </Text>
      </View>
    </ScreenCanvas>
  );
}

function AppShell() {
  const { state, hydrated, activeTab, setActiveTab, modal, setModal } = useApp();
  const { resolvedDark, colors } = useTheme();

  if (!hydrated) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.bgTop }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!state.settings.hasCompletedOnboarding) {
    return (
      <>
        <StatusBar style="light" />
        <OnboardingScreen />
      </>
    );
  }

  let modalContent: React.ReactNode = null;
  if (modal) {
    switch (modal.name) {
      case 'detail':
        modalContent = <DetailScreen supplementId={modal.supplementId} />;
        break;
      case 'editor':
        modalContent = <SupplementEditorScreen supplementId={modal.supplementId} />;
        break;
      case 'travel':
        modalContent = state.settings.isPro ? (
          <TravelRestockScreen initialTab={modal.initialTab} />
        ) : modal.initialTab === 'restock' ? (
          <TravelRestockScreen initialTab="restock" />
        ) : (
          <PaywallScreen />
        );
        break;
      case 'paywall':
        modalContent = <PaywallScreen />;
        break;
      case 'habitEditor':
        modalContent = <HabitEditorScreen />;
        break;
      case 'biomarkerEditor':
        modalContent = state.settings.isPro ? <BiomarkerEditorScreen /> : <PaywallScreen />;
        break;
    }
  }

  const darkStatus = modal?.name === 'paywall' || resolvedDark;

  return (
    <BiometricGate>
      <StatusBar style={darkStatus ? 'light' : 'dark'} />
      <View style={styles.flex}>
        {modalContent ? (
          modalContent
        ) : (
          <>
            {activeTab === 'today' && <TodayScreen />}
            {activeTab === 'cabinet' && <CabinetScreen />}
            {activeTab === 'progress' && <ProgressScreen />}
            {activeTab === 'settings' && <SettingsScreen />}
            <FloatingNavBar
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              onPressAdd={() => setModal({ name: 'editor' })}
            />
          </>
        )}
      </View>
    </BiometricGate>
  );
}

function ProvidersFromState({ children }: { children: React.ReactNode }) {
  const { state } = useApp();
  return (
    <ThemeProvider mode={state.settings.theme} darkVariant={state.settings.darkVariant}>
      <I18nProvider language={state.settings.language}>{children}</I18nProvider>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <ProvidersFromState>
          <AppShell />
        </ProvidersFromState>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lockCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  lockBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockText: { fontSize: 15, fontWeight: '700' },
});
