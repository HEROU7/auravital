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
import { Check, Sparkles, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { useResponsive } from '../utils/responsive';

const HERO = require('../../assets/images/paywall-hero.jpg');

export function PaywallScreen() {
  const { state, setModal, updateSettings } = useApp();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { contentMaxWidth, horizontalPadding, height } = useResponsive();
  const [plan, setPlan] = useState<'annual' | 'monthly'>('annual');

  const features = [
    t.paywall.feat1,
    t.paywall.feat2,
    t.paywall.feat3,
    t.paywall.feat4,
    t.paywall.feat5,
  ];

  // NOTE: Real purchases are wired through the store billing SDK before release.
  const activate = () => {
    updateSettings({ isPro: true });
    setModal(null);
  };

  return (
    <View style={styles.root}>
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ alignItems: 'center', flexGrow: 1 }}
      >
        <View style={[styles.shell, { maxWidth: contentMaxWidth }]}>
          <ImageBackground
            source={HERO}
            resizeMode="cover"
            style={[styles.hero, { height: Math.min(340, height * 0.4) }]}
          >
            <LinearGradient
              colors={['rgba(7,17,13,0.15)', 'rgba(7,17,13,0)', '#07110D']}
              locations={[0, 0.5, 1]}
              style={[
                styles.heroOverlay,
                {
                  paddingTop: Math.max(insets.top + 12, 20),
                  paddingHorizontal: horizontalPadding,
                },
              ]}
            >
              <View style={styles.proTag}>
                <Sparkles size={12} color="#E8C27A" />
                <Text style={styles.proTagText}>{t.common.pro}</Text>
              </View>
              <Pressable
                onPress={() => setModal(null)}
                hitSlop={10}
                style={styles.closeBtn}
                accessibilityLabel={t.common.close}
              >
                <X size={18} color="#FFFFFF" />
              </Pressable>
            </LinearGradient>
          </ImageBackground>

          <View
            style={[
              styles.body,
              {
                paddingHorizontal: horizontalPadding,
                paddingBottom: Math.max(insets.bottom + 20, 28),
              },
            ]}
          >
            <Text style={styles.title}>{t.paywall.title}</Text>
            <Text style={styles.subtitle}>{t.paywall.subtitle}</Text>

            <View style={styles.featList}>
              {features.map((f) => (
                <View key={f} style={styles.featRow}>
                  <Check size={15} color="#6EE7B7" strokeWidth={3} />
                  <Text style={styles.featText}>{f}</Text>
                </View>
              ))}
            </View>

            {state.settings.isPro ? (
              <View style={styles.activeBanner}>
                <Text style={styles.activeText}>{t.paywall.activeProBanner}</Text>
              </View>
            ) : (
              <>
                {/* Annual */}
                <Pressable
                  onPress={() => setPlan('annual')}
                  style={[
                    styles.planCard,
                    plan === 'annual' && styles.planCardActive,
                  ]}
                >
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {t.paywall.badgeRecommended}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.planName}>{t.paywall.annualPlan}</Text>
                    <Text style={styles.planSub}>{t.paywall.annualSub}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.planPrice}>
                      {t.paywall.annualPrice}
                      <Text style={styles.planUnit}> {t.paywall.annualUnit}</Text>
                    </Text>
                    <Text style={styles.trialText}>{t.paywall.freeTrial}</Text>
                  </View>
                </Pressable>

                {/* Monthly */}
                <Pressable
                  onPress={() => setPlan('monthly')}
                  style={[
                    styles.planCard,
                    plan === 'monthly' && styles.planCardActive,
                  ]}
                >
                  <Text style={styles.planName}>{t.paywall.monthlyPlan}</Text>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.planPrice}>
                      {t.paywall.monthlyPrice}
                      <Text style={styles.planUnit}> {t.paywall.monthlyUnit}</Text>
                    </Text>
                    <Text style={styles.planSub}>{t.paywall.monthlySub}</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={activate}
                  style={({ pressed }) => [pressed && { opacity: 0.88 }]}
                >
                  <LinearGradient
                    colors={['#6EE7B7', '#4FAE84']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.cta}
                  >
                    <Text style={styles.ctaTitle}>{t.paywall.ctaTitle}</Text>
                    <Text style={styles.ctaSub}>{t.paywall.ctaSub}</Text>
                  </LinearGradient>
                </Pressable>
              </>
            )}

            <Text style={styles.footer}>{t.paywall.footer}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#07110D' },
  shell: { width: '100%' },
  hero: { width: '100%' },
  heroOverlay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  proTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(232,194,122,0.55)',
    backgroundColor: 'rgba(20,24,18,0.6)',
  },
  proTagText: { color: '#E8C27A', fontSize: 11.5, fontWeight: '800' },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20,30,25,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  body: { gap: 12, marginTop: -8 },
  title: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: { color: 'rgba(214,228,221,0.72)', fontSize: 13.5 },
  featList: { gap: 8, marginTop: 2 },
  featRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  featText: { color: '#E8F1EC', fontSize: 13, flex: 1 },
  planCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(22,36,30,0.85)',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planCardActive: {
    borderColor: '#D9B46E',
    backgroundColor: 'rgba(30,46,36,0.95)',
  },
  badge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: '#D9B46E',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: { color: '#2B1F0C', fontSize: 9.5, fontWeight: '800' },
  planName: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  planSub: { color: 'rgba(205,220,212,0.65)', fontSize: 11.5, marginTop: 2 },
  planPrice: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  planUnit: { fontSize: 12, fontWeight: '500', color: 'rgba(220,232,226,0.7)' },
  trialText: { color: '#6EE7B7', fontSize: 11.5, fontWeight: '700', marginTop: 2 },
  cta: {
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  ctaTitle: { color: '#08170F', fontSize: 15.5, fontWeight: '800' },
  ctaSub: { color: 'rgba(8,23,15,0.72)', fontSize: 11.5, marginTop: 1 },
  activeBanner: {
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(110,231,183,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(110,231,183,0.4)',
  },
  activeText: { color: '#6EE7B7', fontSize: 14, fontWeight: '700' },
  footer: {
    color: 'rgba(200,215,207,0.55)',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
  },
});
