import React, { useState } from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowRight,
  Dumbbell,
  Lock,
  Moon,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { useResponsive } from '../utils/responsive';

const SLIDE_IMAGES = [
  require('../../assets/images/onboarding-1.jpg'),
  require('../../assets/images/onboarding-2.jpg'),
  require('../../assets/images/onboarding-3.jpg'),
];

export function OnboardingScreen() {
  const { updateSettings, applyQuickPack } = useApp();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { contentMaxWidth, horizontalPadding } = useResponsive();
  const [step, setStep] = useState(0);
  const [selectedPack, setSelectedPack] = useState<'gym' | 'sleep' | 'energy'>('energy');

  const slides = [
    { title: t.onboarding.slide1Title, sub: t.onboarding.slide1Sub },
    { title: t.onboarding.slide2Title, sub: t.onboarding.slide2Sub },
    { title: t.onboarding.slide3Title, sub: t.onboarding.slide3Sub },
  ];

  const finish = () => {
    applyQuickPack(selectedPack);
    updateSettings({ hasCompletedOnboarding: true });
  };

  return (
    <View style={styles.root}>
      <ImageBackground
        source={SLIDE_IMAGES[step]}
        style={styles.bgImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={[
            'rgba(7, 17, 13, 0.35)',
            'rgba(7, 17, 13, 0.25)',
            'rgba(7, 17, 13, 0.92)',
            '#07110D',
          ]}
          locations={[0, 0.38, 0.64, 1]}
          style={styles.overlay}
        >
          <View
            style={[
              styles.container,
              {
                maxWidth: contentMaxWidth,
                paddingTop: Math.max(insets.top + 14, 24),
                paddingBottom: Math.max(insets.bottom + 18, 26),
                paddingHorizontal: horizontalPadding,
              },
            ]}
          >
            {/* Top Bar */}
            <View style={styles.topRow}>
              <View style={styles.localPill}>
                <Lock size={12} color="#7CE3AE" strokeWidth={2.2} />
                <Text style={styles.localPillText}>{t.common.localPrivate}</Text>
              </View>

              <View style={styles.dotsRow}>
                {[0, 1, 2].map((i) => (
                  <Pressable
                    key={i}
                    onPress={() => setStep(i)}
                    style={[
                      styles.dot,
                      i === step ? styles.dotActive : styles.dotIdle,
                    ]}
                  />
                ))}
              </View>
            </View>

            {/* Bottom Content */}
            <ScrollView
              contentContainerStyle={styles.bottomScroll}
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              <Text style={styles.title}>{slides[step].title}</Text>
              <Text style={styles.subtitle}>{slides[step].sub}</Text>

              {step === 0 ? (
                <View style={styles.packsSection}>
                  <Text style={styles.packsHeading}>{t.onboarding.quickPacks}</Text>
                  <View style={styles.packsRow}>
                    {(
                      [
                        {
                          id: 'gym' as const,
                          title: t.onboarding.packGym,
                          sub: t.onboarding.packGymSub,
                          Icon: Dumbbell,
                        },
                        {
                          id: 'sleep' as const,
                          title: t.onboarding.packSleep,
                          sub: t.onboarding.packSleepSub,
                          Icon: Moon,
                        },
                        {
                          id: 'energy' as const,
                          title: t.onboarding.packEnergy,
                          sub: t.onboarding.packEnergySub,
                          Icon: Zap,
                        },
                      ] as const
                    ).map(({ id, title, sub, Icon }) => {
                      const active = selectedPack === id;
                      return (
                        <Pressable
                          key={id}
                          onPress={() => setSelectedPack(id)}
                          style={[
                            styles.packCard,
                            active && styles.packCardActive,
                          ]}
                        >
                          <Icon
                            size={16}
                            color={active ? '#7CE3AE' : '#E2B362'}
                            strokeWidth={2.1}
                          />
                          <Text style={styles.packTitle} numberOfLines={2}>
                            {title}
                          </Text>
                          <Text style={styles.packSub} numberOfLines={2}>
                            {sub}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              <Pressable
                onPress={() => (step < 2 ? setStep(step + 1) : finish())}
                style={({ pressed }) => [pressed && { opacity: 0.88 }]}
              >
                <LinearGradient
                  colors={['#7CE3AE', '#58C48E']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.ctaBtn}
                >
                  <Text style={styles.ctaText}>
                    {step < 2 ? t.onboarding.next : t.onboarding.startNow}
                  </Text>
                  <ArrowRight size={18} color="#081A12" strokeWidth={2.4} />
                </LinearGradient>
              </Pressable>

              {step < 2 ? (
                <Pressable onPress={finish} style={styles.skipBtn}>
                  <Text style={styles.skipText}>{t.onboarding.skip}</Text>
                </Pressable>
              ) : null}

              <Text style={styles.disclaimer}>{t.onboarding.disclaimer}</Text>
            </ScrollView>
          </View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#07110D' },
  bgImage: { flex: 1, width: '100%' },
  overlay: { flex: 1, alignItems: 'center' },
  container: {
    flex: 1,
    width: '100%',
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  localPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(13, 35, 26, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(124, 227, 174, 0.28)',
  },
  localPillText: {
    color: '#D9F5E6',
    fontSize: 11.5,
    fontWeight: '600',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: { height: 5, borderRadius: 999 },
  dotActive: { width: 22, backgroundColor: '#7CE3AE' },
  dotIdle: { width: 6, backgroundColor: 'rgba(255,255,255,0.28)' },
  bottomScroll: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    gap: 14,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    lineHeight: 33,
  },
  subtitle: {
    color: 'rgba(225, 237, 231, 0.76)',
    fontSize: 14,
    lineHeight: 20,
  },
  packsSection: {
    marginTop: 4,
    gap: 8,
  },
  packsHeading: {
    color: '#E3B668',
    fontSize: 12,
    fontWeight: '700',
  },
  packsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  packCard: {
    flex: 1,
    borderRadius: 16,
    padding: 11,
    backgroundColor: 'rgba(18, 40, 31, 0.76)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    gap: 5,
  },
  packCardActive: {
    backgroundColor: 'rgba(28, 68, 50, 0.88)',
    borderColor: '#7CE3AE',
  },
  packTitle: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  packSub: {
    color: 'rgba(205, 224, 214, 0.72)',
    fontSize: 10.5,
    lineHeight: 14,
  },
  ctaBtn: {
    marginTop: 4,
    height: 54,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    color: '#081A12',
    fontSize: 15.5,
    fontWeight: '800',
  },
  skipBtn: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  skipText: {
    color: 'rgba(220, 235, 227, 0.72)',
    fontSize: 12.5,
    fontWeight: '600',
  },
  disclaimer: {
    color: 'rgba(195, 212, 203, 0.56)',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 15,
  },
});
