import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlertCircle,
  Bell,
  Check,
  Droplets,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Timer,
  UserCircle2,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n/I18nContext';
import { useResponsive } from '../utils/responsive';
import { AmberGlassCard, GlassCard, ScreenCanvas } from '../components/LiquidGlass';
import { DoseIcon3D, ProgressRing } from '../components/DoseIcons';

function formatCountdown(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} min`;
}

export function TodayScreen() {
  const {
    state,
    toggleSupplementTaken,
    logAsNeededDose,
    incrementHabit,
    decrementHabit,
    toggleHabitCompleted,
    updatePulse,
    setModal,
    setActiveTab,
  } = useApp();
  const { colors } = useTheme();
  const { t, formatTodayDate, tr } = useI18n();
  const insets = useSafeAreaInsets();
  const { horizontalPadding, isSmallPhone } = useResponsive();

  const [section, setSection] = useState<'supplements' | 'habits'>('supplements');

  // Local interactive stretching timer
  const stretchHabit = state.habits.find((h) => h.type === 'timer');
  const [timerSec, setTimerSec] = useState(stretchHabit?.durationSeconds ?? 300);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (stretchHabit && !stretchHabit.completedToday) {
            toggleHabitCompleted(stretchHabit.id);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, stretchHabit?.id]);

  // Scheduled active supplements
  const scheduled = state.supplements.filter(
    (s) => s.frequency !== 'as_needed' && !s.paused
  );
  const asNeeded = state.supplements.filter((s) => s.frequency === 'as_needed');
  const takenCount = scheduled.filter((s) => s.takenToday).length;
  const totalScheduled = scheduled.length;
  const progressRatio = totalScheduled > 0 ? takenCount / totalScheduled : 0;
  const progressPct = Math.round(progressRatio * 100);

  const lowStockSupplements = state.supplements.filter(
    (s) => s.stock <= s.lowStockThreshold
  );
  const minDaysLeft = lowStockSupplements.reduce((min, s) => {
    const days = Math.max(1, Math.floor(s.stock / Math.max(1, s.doseCount)));
    return Math.min(min, days);
  }, 4);

  const hydration = state.habits.find((h) => h.type === 'counter');
  const checkHabits = state.habits.filter((h) => h.type === 'check');
  const completedHabitsCount = state.habits.filter((h) => h.completedToday).length;

  return (
    <ScreenCanvas>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 10, 20),
            paddingBottom: Math.max(insets.bottom + 98, 110),
            paddingHorizontal: horizontalPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Utility Bar (Exact Apple Liquid Glass Replica) */}
        <View style={styles.topRow}>
          <View
            style={[
              styles.privacyPill,
              {
                backgroundColor: colors.privacyPillBg,
                borderColor: colors.privacyPillBorder,
              },
            ]}
          >
            <ShieldCheck size={13} color={colors.privacyPillText} strokeWidth={2.2} />
            <Text style={[styles.privacyText, { color: colors.privacyPillText }]}>
              {t.common.localPrivate}
            </Text>
          </View>

          <LinearGradient
            colors={[colors.utilityPillBgStart, colors.utilityPillBgEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.utilityPill,
              { borderColor: colors.utilityPillBorder },
            ]}
          >
            <Pressable
              onPress={() => setActiveTab('settings')}
              hitSlop={8}
              style={styles.utilityTouch}
            >
              <Bell size={17} color={colors.utilityIcon} strokeWidth={1.9} />
            </Pressable>
            <Pressable
              onPress={() => setActiveTab('settings')}
              hitSlop={8}
              style={styles.utilityTouch}
            >
              <UserCircle2 size={19} color={colors.utilityIcon} strokeWidth={1.9} />
            </Pressable>
          </LinearGradient>
        </View>

        {/* Date + Title */}
        <View style={styles.titleBlock}>
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {formatTodayDate()}
          </Text>
          <Text style={[styles.titleH1, { color: colors.textPrimary }]}>
            {t.today.title}
          </Text>
        </View>

        {/* Bento Summary Grid */}
        <View style={styles.bento}>
          <GlassCard style={styles.ringCard}>
            <View style={styles.ringWrap}>
              <ProgressRing
                progress={progressRatio}
                size={isSmallPhone ? 88 : 98}
                trackColor={colors.ringTrack}
              />
              <View style={styles.ringCenter}>
                <Text style={[styles.ringNum, { color: colors.textPrimary }]}>
                  {takenCount} {t.today.of}
                </Text>
                <Text style={[styles.ringDen, { color: colors.textMuted }]}>
                  {totalScheduled}
                </Text>
              </View>
            </View>
            <Text
              style={[styles.ringLabel, { color: colors.textPrimary }]}
              numberOfLines={1}
            >
              {t.today.dosesCompleted}
            </Text>
            <View
              style={[styles.pctPill, { backgroundColor: colors.sagePillBg }]}
            >
              <Text style={[styles.pctText, { color: colors.sagePillText }]}>
                {progressPct}% {t.common.today}
              </Text>
            </View>
          </GlassCard>

          <View style={styles.bentoRight}>
            <GlassCard style={styles.miniCard}>
              <View
                style={[styles.amberPill, { backgroundColor: colors.amberPillBg }]}
              >
                <Flame size={12} color={colors.amberPillText} fill={colors.amberPillText} />
                <Text style={[styles.amberPillText, { color: colors.amberPillText }]}>
                  {state.settings.streakDays} {t.common.days}
                </Text>
              </View>
              <Text style={[styles.miniTitle, { color: colors.textPrimary }]}>
                {t.today.streak}
              </Text>
              <Text style={[styles.miniSub, { color: colors.textMuted }]}>
                {t.today.streakSub}
              </Text>
            </GlassCard>

            <GlassCard
              style={styles.miniCard}
              onPress={() => setModal({ name: 'travel', initialTab: 'restock' })}
            >
              <View
                style={[styles.amberPill, { backgroundColor: colors.amberPillBg }]}
              >
                <AlertCircle size={12} color={colors.amberPillText} strokeWidth={2.3} />
                <Text style={[styles.amberPillText, { color: colors.amberPillText }]}>
                  {lowStockSupplements.length > 0
                    ? `${minDaysLeft} ${t.common.days}`
                    : 'OK'}
                </Text>
              </View>
              <Text style={[styles.miniTitle, { color: colors.textPrimary }]}>
                {t.today.lowStock}
              </Text>
              <Text style={[styles.miniSub, { color: colors.textMuted }]}>
                {t.today.lowStockSub}
              </Text>
            </GlassCard>
          </View>
        </View>

        {/* Live Waiting Window Banner */}
        {state.waitingWindow.active ? (
          <AmberGlassCard style={styles.waitBanner}>
            <View style={styles.waitLeft}>
              <Timer size={19} color="#C69546" strokeWidth={2} />
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.waitTitle, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {t.today.waitingTitle}: {state.waitingWindow.supplementName}
                </Text>
                <Text
                  style={[styles.waitSub, { color: colors.amberBannerSub }]}
                  numberOfLines={1}
                >
                  {state.waitingWindow.avoidText}
                </Text>
              </View>
            </View>
            <Text
              style={[
                styles.waitTime,
                { color: colors.isDark ? colors.amberPillText : colors.primary },
              ]}
            >
              {formatCountdown(state.waitingWindow.remainingSeconds)}
            </Text>
          </AmberGlassCard>
        ) : null}

        {/* Section Header + Clean Pill Switcher (Supplements | Habits) */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {section === 'supplements' ? t.today.yourRoutine : t.habits.title}
          </Text>
          <View
            style={[
              styles.segmentPill,
              {
                backgroundColor: colors.glassBg,
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <Pressable
              onPress={() => setSection('supplements')}
              style={[
                styles.segBtn,
                section === 'supplements' && {
                  backgroundColor: colors.primary,
                },
              ]}
            >
              <Text
                style={[
                  styles.segText,
                  {
                    color:
                      section === 'supplements'
                        ? colors.textInverse
                        : colors.textMuted,
                  },
                ]}
              >
                {t.today.tabSupplements}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSection('habits')}
              style={[
                styles.segBtn,
                section === 'habits' && {
                  backgroundColor: colors.primary,
                },
              ]}
            >
              <Text
                style={[
                  styles.segText,
                  {
                    color:
                      section === 'habits'
                        ? colors.textInverse
                        : colors.textMuted,
                  },
                ]}
              >
                {t.today.tabHabits}
              </Text>
            </Pressable>
          </View>
        </View>

        {section === 'supplements' ? (
          <>
            {/* Scheduled Routine Cards (Exact Horizontal Layout from Approved Mockup) */}
            <View style={styles.listGap}>
              {scheduled.map((sup) => {
                const isLow = sup.stock <= sup.lowStockThreshold;
                return (
                  <GlassCard
                    key={sup.id}
                    style={styles.routineCard}
                    onPress={() =>
                      setModal({ name: 'detail', supplementId: sup.id })
                    }
                  >
                    <View style={styles.routineLeft}>
                      <View style={styles.iconBox}>
                        <DoseIcon3D form={sup.form} color={sup.color} size={36} />
                      </View>
                      <View style={styles.medInfo}>
                        <Text
                          style={[styles.medName, { color: colors.textPrimary }]}
                          numberOfLines={1}
                        >
                          {sup.name}
                        </Text>
                        <Text style={[styles.medMeta, { color: colors.textMuted }]}>
                          {sup.dosage}
                        </Text>
                        <Text style={[styles.medMeta, { color: colors.textMuted }]}>
                          {sup.timingLabel} · {sup.time}
                        </Text>
                        <Text
                          style={[
                            styles.medMeta,
                            isLow
                              ? {
                                  color: colors.isDark
                                    ? colors.amberPillText
                                    : '#B57A25',
                                  fontWeight: '600',
                                }
                              : { color: colors.textMuted },
                          ]}
                        >
                          {isLow
                            ? tr(t.today.lowStockRemaining, { n: sup.stock })
                            : `${t.today.stockLabel}: ${sup.stock} ${t.common.units}`}
                        </Text>
                      </View>
                    </View>

                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleSupplementTaken(sup.id);
                      }}
                      hitSlop={10}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: sup.takenToday }}
                      style={[
                        styles.checkCircle,
                        sup.takenToday
                          ? { backgroundColor: colors.checkDoneBg, borderWidth: 0 }
                          : {
                              borderWidth: 1.8,
                              borderColor: colors.checkTodoBorder,
                            },
                      ]}
                    >
                      {sup.takenToday ? (
                        <Check
                          size={14}
                          color={colors.checkDoneIcon}
                          strokeWidth={3}
                        />
                      ) : null}
                    </Pressable>
                  </GlassCard>
                );
              })}
            </View>

            {/* As-Needed Supplements (PRN with 24h safe limit) */}
            {asNeeded.length > 0 ? (
              <View style={styles.subSection}>
                <Text style={[styles.subSectionLabel, { color: colors.textMuted }]}>
                  {t.today.asNeededTitle}
                </Text>
                {asNeeded.map((sup) => {
                  const limit = sup.maxDailyAsNeeded ?? 3;
                  const atMax = sup.asNeededTakenToday >= limit;
                  return (
                    <GlassCard
                      key={sup.id}
                      style={styles.asNeededCard}
                      onPress={() =>
                        setModal({ name: 'detail', supplementId: sup.id })
                      }
                    >
                      <View style={styles.routineLeft}>
                        <DoseIcon3D form={sup.form} color={sup.color} size={32} />
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[styles.medName, { color: colors.textPrimary }]}
                          >
                            {sup.name}
                          </Text>
                          <Text
                            style={[
                              styles.medMeta,
                              {
                                color: atMax
                                  ? colors.coralPillText
                                  : colors.textMuted,
                              },
                            ]}
                          >
                            {tr(t.today.asNeededLimit, {
                              taken: sup.asNeededTakenToday,
                              max: limit,
                            })}
                          </Text>
                        </View>
                      </View>
                      <Pressable
                        disabled={atMax}
                        onPress={(e) => {
                          e.stopPropagation();
                          logAsNeededDose(sup.id);
                        }}
                        style={[
                          styles.prnBtn,
                          {
                            backgroundColor: atMax
                              ? colors.coralPillBg
                              : colors.sagePillBg,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.prnBtnText,
                            {
                              color: atMax
                                ? colors.coralPillText
                                : colors.sagePillText,
                            },
                          ]}
                        >
                          {atMax ? '24h Max' : t.today.takeDose}
                        </Text>
                      </Pressable>
                    </GlassCard>
                  );
                })}
              </View>
            ) : null}

            {/* Daily Energy / Mood Pulse */}
            <GlassCard style={styles.pulseCard}>
              <Text style={[styles.pulseTitle, { color: colors.textPrimary }]}>
                {t.today.dailyPulse}
              </Text>
              <View style={styles.pulseRow}>
                <Text style={[styles.pulseLabel, { color: colors.textMuted }]}>
                  {t.today.energy}
                </Text>
                <View style={styles.dotsScale}>
                  {[1, 2, 3, 4, 5].map((lvl) => {
                    const active = state.pulse.energy >= lvl;
                    return (
                      <Pressable
                        key={lvl}
                        onPress={() => updatePulse(lvl, state.pulse.mood)}
                        style={[
                          styles.levelPill,
                          {
                            backgroundColor: active
                              ? colors.primary
                              : colors.inputBg,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.levelNum,
                            {
                              color: active
                                ? colors.textInverse
                                : colors.textMuted,
                            },
                          ]}
                        >
                          {lvl}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </GlassCard>
          </>
        ) : (
          /* HABITS & WELLNESS VIEW */
          <View style={styles.listGap}>
            {/* Hydration Card */}
            {hydration ? (
              <GlassCard style={styles.hydrationCard}>
                <View style={styles.hydrationTop}>
                  <View style={styles.routineLeft}>
                    <View
                      style={[
                        styles.habitIconWrap,
                        { backgroundColor: colors.sagePillBg },
                      ]}
                    >
                      <Droplets size={20} color={colors.sagePillText} />
                    </View>
                    <View>
                      <Text style={[styles.medName, { color: colors.textPrimary }]}>
                        {t.habits.hydration}
                      </Text>
                      <Text style={[styles.medMeta, { color: colors.textMuted }]}>
                        {hydration.subtitle}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.hydrationCount, { color: colors.primary }]}>
                    {tr(t.habits.glassesOf, {
                      n: hydration.currentValue,
                      target: hydration.targetValue,
                    })}
                  </Text>
                </View>

                <View
                  style={[styles.progressBarBg, { backgroundColor: colors.inputBg }]}
                >
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        backgroundColor: colors.primary,
                        width: `${Math.min(
                          100,
                          (hydration.currentValue / hydration.targetValue) * 100
                        )}%`,
                      },
                    ]}
                  />
                </View>

                <View style={styles.hydrationBottom}>
                  <Text style={[styles.medMeta, { color: colors.textMuted }]}>
                    {(hydration.currentValue * 0.25).toFixed(2)} L /{' '}
                    {(hydration.targetValue * 0.25).toFixed(1)} L
                  </Text>
                  <View style={styles.hydrationBtns}>
                    <Pressable
                      onPress={() => decrementHabit(hydration.id)}
                      style={[
                        styles.smallRoundBtn,
                        { backgroundColor: colors.inputBg },
                      ]}
                    >
                      <Text style={[styles.smallRoundText, { color: colors.textPrimary }]}>
                        −
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => incrementHabit(hydration.id)}
                      style={[
                        styles.addGlassBtn,
                        { backgroundColor: colors.sagePillBg },
                      ]}
                    >
                      <Text
                        style={[styles.addGlassText, { color: colors.sagePillText }]}
                      >
                        {t.habits.addGlass}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </GlassCard>
            ) : null}

            {/* 2-Column Daily Habit Checks */}
            <View style={styles.habitGrid}>
              {checkHabits.map((h) => (
                <GlassCard
                  key={h.id}
                  style={styles.habitMiniCard}
                  onPress={() => toggleHabitCompleted(h.id)}
                >
                  <View style={styles.habitMiniTop}>
                    <View
                      style={[
                        styles.habitIconWrap,
                        {
                          backgroundColor:
                            h.icon === 'sun'
                              ? colors.amberPillBg
                              : colors.sagePillBg,
                        },
                      ]}
                    >
                      {h.icon === 'sun' ? (
                        <Sun size={18} color={colors.amberPillText} />
                      ) : (
                        <Sparkles size={18} color={colors.sagePillText} />
                      )}
                    </View>
                    <View
                      style={[
                        styles.checkCircle,
                        h.completedToday
                          ? { backgroundColor: colors.checkDoneBg, borderWidth: 0 }
                          : {
                              borderWidth: 1.8,
                              borderColor: colors.checkTodoBorder,
                            },
                      ]}
                    >
                      {h.completedToday ? (
                        <Check
                          size={14}
                          color={colors.checkDoneIcon}
                          strokeWidth={3}
                        />
                      ) : null}
                    </View>
                  </View>
                  <Text
                    style={[styles.medName, { color: colors.textPrimary, marginTop: 8 }]}
                    numberOfLines={2}
                  >
                    {h.title}
                  </Text>
                  <Text style={[styles.medMeta, { color: colors.textMuted }]}>
                    {h.subtitle} ·{' '}
                    {h.completedToday ? t.habits.completed : t.habits.pending}
                  </Text>
                </GlassCard>
              ))}
            </View>

            {/* Live Timer Habit Card */}
            {stretchHabit ? (
              <GlassCard style={styles.timerCard}>
                <View style={styles.routineLeft}>
                  <View
                    style={[
                      styles.habitIconWrap,
                      { backgroundColor: colors.amberPillBg },
                    ]}
                  >
                    <Timer size={20} color={colors.amberPillText} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View
                      style={[
                        styles.timerTag,
                        { backgroundColor: colors.amberPillBg },
                      ]}
                    >
                      <Text
                        style={[styles.timerTagText, { color: colors.amberPillText }]}
                      >
                        {t.habits.timerBadge}
                      </Text>
                    </View>
                    <Text style={[styles.medName, { color: colors.textPrimary }]}>
                      {stretchHabit.title}
                    </Text>
                    <Text style={[styles.medMeta, { color: colors.textMuted }]}>
                      {formatCountdown(timerSec)} · {stretchHabit.subtitle}
                    </Text>
                  </View>
                </View>
                <View style={styles.timerControls}>
                  <Pressable
                    onPress={() => {
                      setTimerRunning(false);
                      setTimerSec(stretchHabit.durationSeconds ?? 300);
                    }}
                    style={[
                      styles.timerResetBtn,
                      { backgroundColor: colors.inputBg },
                    ]}
                  >
                    <RotateCcw size={15} color={colors.textMuted} />
                  </Pressable>
                  <Pressable
                    onPress={() => setTimerRunning((r) => !r)}
                    style={[
                      styles.timerPlayBtn,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    {timerRunning ? (
                      <Pause size={17} color={colors.textInverse} />
                    ) : (
                      <Play size={17} color={colors.textInverse} />
                    )}
                  </Pressable>
                </View>
              </GlassCard>
            ) : null}

            {/* Summary Strip + Add Habit */}
            <View style={styles.habitFooter}>
              <Text style={[styles.medMeta, { color: colors.textMuted }]}>
                {tr(t.habits.summary, {
                  done: completedHabitsCount,
                  total: state.habits.length,
                })}
              </Text>
              <Pressable
                onPress={() => setModal({ name: 'habitEditor' })}
                style={[styles.newHabitBtn, { backgroundColor: colors.primary }]}
              >
                <Plus size={14} color={colors.textInverse} strokeWidth={2.6} />
                <Text
                  style={[styles.newHabitText, { color: colors.textInverse }]}
                >
                  {t.habits.newHabit}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 12 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  privacyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  privacyText: { fontSize: 11, fontWeight: '600' },
  utilityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  utilityTouch: { padding: 2 },
  titleBlock: { marginTop: 2 },
  dateText: { fontSize: 12.5, fontWeight: '500' },
  titleH1: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.7,
    marginTop: 1,
  },
  bento: { flexDirection: 'row', gap: 10 },
  ringCard: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ringWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  ringNum: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  ringDen: { fontSize: 13, fontWeight: '600', marginTop: -1 },
  ringLabel: { fontSize: 12.5, fontWeight: '700', marginTop: 2 },
  pctPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  pctText: { fontSize: 11, fontWeight: '700' },
  bentoRight: { flex: 1, gap: 10 },
  miniCard: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 13,
    justifyContent: 'center',
    gap: 3,
  },
  amberPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 2,
  },
  amberPillText: { fontSize: 11, fontWeight: '700' },
  miniTitle: { fontSize: 13.5, fontWeight: '700' },
  miniSub: { fontSize: 11, fontWeight: '500' },
  waitBanner: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  waitLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  waitTitle: { fontSize: 12.5, fontWeight: '700' },
  waitSub: { fontSize: 11, marginTop: 1 },
  waitTime: { fontSize: 12.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    gap: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  segmentPill: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  segBtn: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
  },
  segText: { fontSize: 11, fontWeight: '700' },
  listGap: { gap: 10 },
  routineCard: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  routineLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  iconBox: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  medInfo: { flex: 1, gap: 1 },
  medName: { fontSize: 14, fontWeight: '700' },
  medMeta: { fontSize: 11.5, lineHeight: 15.5 },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subSection: { gap: 8, marginTop: 4 },
  subSectionLabel: { fontSize: 12, fontWeight: '700', paddingLeft: 2 },
  asNeededCard: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  prnBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  prnBtnText: { fontSize: 11, fontWeight: '700' },
  pulseCard: {
    padding: 14,
    gap: 10,
    marginTop: 2,
  },
  pulseTitle: { fontSize: 13.5, fontWeight: '700' },
  pulseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pulseLabel: { fontSize: 12, fontWeight: '600' },
  dotsScale: { flexDirection: 'row', gap: 6 },
  levelPill: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelNum: { fontSize: 12, fontWeight: '700' },
  hydrationCard: { padding: 15, gap: 12 },
  hydrationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  hydrationCount: { fontSize: 13, fontWeight: '800' },
  progressBarBg: { height: 8, borderRadius: 999, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 999 },
  hydrationBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hydrationBtns: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  smallRoundBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallRoundText: { fontSize: 17, fontWeight: '700' },
  addGlassBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  addGlassText: { fontSize: 12, fontWeight: '700' },
  habitGrid: { flexDirection: 'row', gap: 10 },
  habitMiniCard: { flex: 1, padding: 14 },
  habitMiniTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  habitIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerCard: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  timerTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    marginBottom: 4,
  },
  timerTagText: { fontSize: 10, fontWeight: '700' },
  timerControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timerResetBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerPlayBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  newHabitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  newHabitText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
