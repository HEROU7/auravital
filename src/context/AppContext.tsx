import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  AppDataState,
  AppSettings,
  Biomarker,
  Habit,
  ModalRoute,
  RootTab,
  Supplement,
  ToleranceFeeling,
} from '../types/models';
import { SEED_STATE } from '../data/seedData';
import {
  decodeLocalBackup,
  encodeLocalBackup,
  loadLocalState,
  saveLocalState,
} from '../storage/localDb';

function triggerHaptic(style: 'light' | 'medium' | 'success' = 'light') {
  if (Platform.OS === 'web') return;
  if (style === 'success') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } else if (style === 'medium') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  } else {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

interface AppContextValue {
  state: AppDataState;
  hydrated: boolean;
  activeTab: RootTab;
  setActiveTab: (tab: RootTab) => void;
  modal: ModalRoute;
  setModal: (route: ModalRoute) => void;
  // Supplements
  toggleSupplementTaken: (id: string) => void;
  logAsNeededDose: (id: string) => boolean;
  addSupplement: (sup: Omit<Supplement, 'id' | 'takenToday' | 'asNeededTakenToday' | 'paused'>) => void;
  updateSupplement: (id: string, patch: Partial<Supplement>) => void;
  deleteSupplement: (id: string) => void;
  togglePauseSupplement: (id: string) => void;
  setSupplementTolerance: (id: string, tolerance: ToleranceFeeling) => void;
  applyQuickPack: (pack: 'gym' | 'sleep' | 'energy') => void;
  // Habits
  incrementHabit: (id: string) => void;
  decrementHabit: (id: string) => void;
  toggleHabitCompleted: (id: string) => void;
  addHabit: (habit: Omit<Habit, 'id' | 'currentValue' | 'completedToday'>) => void;
  // Progress & Biomarkers
  updatePulse: (energy: number, mood: number) => void;
  addBiomarker: (bio: Omit<Biomarker, 'id'>) => void;
  // Travel & Restock
  setTravelDays: (days: number) => void;
  toggleTravelExtraDay: () => void;
  togglePackedItem: (id: string) => void;
  restockUrgentItems: () => void;
  // Settings & Backup
  updateSettings: (patch: Partial<AppSettings>) => void;
  exportBackupString: () => string;
  importBackupString: (raw: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppDataState>(SEED_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<RootTab>('today');
  const [modal, setModal] = useState<ModalRoute>(null);
  const isFirstSave = useRef(true);

  useEffect(() => {
    loadLocalState().then((loaded) => {
      setState(loaded);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (isFirstSave.current) {
      isFirstSave.current = false;
      return;
    }
    saveLocalState(state);
  }, [state, hydrated]);

  // Live waiting window countdown
  useEffect(() => {
    if (!state.waitingWindow.active || state.waitingWindow.remainingSeconds <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setState((prev) => {
        if (!prev.waitingWindow.active) return prev;
        const nextSec = Math.max(0, prev.waitingWindow.remainingSeconds - 1);
        return {
          ...prev,
          waitingWindow: {
            ...prev.waitingWindow,
            remainingSeconds: nextSec,
            active: nextSec > 0,
          },
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [state.waitingWindow.active]);

  const toggleSupplementTaken = (id: string) => {
    triggerHaptic('success');
    setState((prev) => {
      let nextWaiting = prev.waitingWindow;
      const supplements = prev.supplements.map((s) => {
        if (s.id !== id) return s;
        const nextTaken = !s.takenToday;
        const stockDelta = nextTaken ? -s.doseCount : s.doseCount;
        const nextStock = Math.max(0, s.stock + stockDelta);
        if (nextTaken && s.waitingWindowMinutes && s.waitingWindowMinutes > 0) {
          nextWaiting = {
            supplementId: s.id,
            supplementName: s.name.split(' ')[0],
            avoidText: s.waitingWindowAvoid || 'Evita cafeína y lácteos',
            remainingSeconds: s.waitingWindowMinutes * 60,
            active: true,
          };
        }
        return {
          ...s,
          takenToday: nextTaken,
          stock: nextStock,
          lastTakenIso: nextTaken ? new Date().toISOString() : s.lastTakenIso,
        };
      });
      return { ...prev, supplements, waitingWindow: nextWaiting };
    });
  };

  const logAsNeededDose = (id: string): boolean => {
    const target = state.supplements.find((s) => s.id === id);
    if (!target) return false;
    const limit = target.maxDailyAsNeeded ?? 3;
    if (target.asNeededTakenToday >= limit) {
      triggerHaptic('medium');
      return false;
    }
    triggerHaptic('success');
    setState((prev) => ({
      ...prev,
      supplements: prev.supplements.map((s) =>
        s.id === id
          ? {
              ...s,
              asNeededTakenToday: s.asNeededTakenToday + 1,
              stock: Math.max(0, s.stock - s.doseCount),
              lastTakenIso: new Date().toISOString(),
            }
          : s
      ),
    }));
    return true;
  };

  const addSupplement: AppContextValue['addSupplement'] = (sup) => {
    triggerHaptic('success');
    const newItem: Supplement = {
      ...sup,
      id: `sup-${Date.now()}`,
      paused: false,
      takenToday: false,
      asNeededTakenToday: 0,
    };
    setState((prev) => ({
      ...prev,
      supplements: [newItem, ...prev.supplements],
    }));
  };

  const updateSupplement = (id: string, patch: Partial<Supplement>) => {
    triggerHaptic('light');
    setState((prev) => ({
      ...prev,
      supplements: prev.supplements.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteSupplement = (id: string) => {
    triggerHaptic('medium');
    setState((prev) => ({
      ...prev,
      supplements: prev.supplements.filter((s) => s.id !== id),
      packedIds: prev.packedIds.filter((pid) => pid !== id),
    }));
  };

  const togglePauseSupplement = (id: string) => {
    triggerHaptic('light');
    setState((prev) => ({
      ...prev,
      supplements: prev.supplements.map((s) =>
        s.id === id ? { ...s, paused: !s.paused } : s
      ),
    }));
  };

  const setSupplementTolerance = (id: string, tolerance: ToleranceFeeling) => {
    triggerHaptic('light');
    updateSupplement(id, { tolerance });
  };

  const applyQuickPack = (pack: 'gym' | 'sleep' | 'energy') => {
    triggerHaptic('success');
    if (pack === 'gym') {
      const hasCreatine = state.supplements.some((s) =>
        s.name.toLowerCase().includes('creatina')
      );
      if (!hasCreatine) {
        addSupplement({
          name: 'Creatina Monohidrato',
          dosage: '5 g · 1 scoop',
          doseCount: 1,
          unitLabel: 'scoops',
          form: 'scoop',
          color: 'white',
          frequency: 'daily',
          time: '10:00',
          timingLabel: 'Post-entreno',
          absorptionRule: 'with_food',
          stock: 50,
          initialStock: 60,
          lowStockThreshold: 10,
          expiryDate: '11/2027',
          bottlePrice: 22.0,
          missedDoseRule: 'Tomar en cualquier momento del día con agua abundante.',
        });
      }
    } else if (pack === 'sleep') {
      const hasTheanine = state.supplements.some((s) =>
        s.name.toLowerCase().includes('teanina')
      );
      if (!hasTheanine) {
        addSupplement({
          name: 'L-Teanina 200 mg',
          dosage: '200 mg · 1 cápsula',
          doseCount: 1,
          unitLabel: 'cápsulas',
          form: 'capsule',
          color: 'sage',
          frequency: 'daily',
          time: '21:30',
          timingLabel: 'Antes de dormir',
          absorptionRule: 'fasting',
          stock: 45,
          initialStock: 60,
          lowStockThreshold: 10,
          expiryDate: '09/2027',
          bottlePrice: 17.5,
          missedDoseRule: 'Tomar 45 min antes de dormir.',
        });
      }
    }
  };

  const incrementHabit = (id: string) => {
    triggerHaptic('light');
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;
        const nextVal = Math.min(h.targetValue, h.currentValue + 1);
        return {
          ...h,
          currentValue: nextVal,
          completedToday: nextVal >= h.targetValue,
        };
      }),
    }));
  };

  const decrementHabit = (id: string) => {
    triggerHaptic('light');
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;
        const nextVal = Math.max(0, h.currentValue - 1);
        return {
          ...h,
          currentValue: nextVal,
          completedToday: nextVal >= h.targetValue,
        };
      }),
    }));
  };

  const toggleHabitCompleted = (id: string) => {
    triggerHaptic('success');
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;
        const nextDone = !h.completedToday;
        return {
          ...h,
          completedToday: nextDone,
          currentValue: nextDone ? h.targetValue : 0,
        };
      }),
    }));
  };

  const addHabit: AppContextValue['addHabit'] = (habit) => {
    triggerHaptic('success');
    const created: Habit = {
      ...habit,
      id: `hab-${Date.now()}`,
      currentValue: 0,
      completedToday: false,
    };
    setState((prev) => ({ ...prev, habits: [...prev.habits, created] }));
  };

  const updatePulse = (energy: number, mood: number) => {
    triggerHaptic('light');
    setState((prev) => ({
      ...prev,
      pulse: { energy, mood, updatedAt: new Date().toISOString() },
    }));
  };

  const addBiomarker: AppContextValue['addBiomarker'] = (bio) => {
    triggerHaptic('success');
    setState((prev) => ({
      ...prev,
      biomarkers: [{ ...bio, id: `bio-${Date.now()}` }, ...prev.biomarkers],
    }));
  };

  const setTravelDays = (days: number) => {
    triggerHaptic('light');
    setState((prev) => ({
      ...prev,
      travelDays: Math.max(1, Math.min(60, days)),
    }));
  };

  const toggleTravelExtraDay = () => {
    triggerHaptic('light');
    setState((prev) => ({ ...prev, travelExtraDay: !prev.travelExtraDay }));
  };

  const togglePackedItem = (id: string) => {
    triggerHaptic('light');
    setState((prev) => {
      const exists = prev.packedIds.includes(id);
      return {
        ...prev,
        packedIds: exists
          ? prev.packedIds.filter((x) => x !== id)
          : [...prev.packedIds, id],
      };
    });
  };

  const restockUrgentItems = () => {
    triggerHaptic('success');
    setState((prev) => ({
      ...prev,
      supplements: prev.supplements.map((s) =>
        s.stock <= s.lowStockThreshold ? { ...s, stock: s.initialStock } : s
      ),
    }));
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    triggerHaptic('light');
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const exportBackupString = () => encodeLocalBackup(state);

  const importBackupString = (raw: string) => {
    const decoded = decodeLocalBackup(raw);
    if (!decoded) return false;
    setState(decoded);
    return true;
  };

  return (
    <AppContext.Provider
      value={{
        state,
        hydrated,
        activeTab,
        setActiveTab,
        modal,
        setModal,
        toggleSupplementTaken,
        logAsNeededDose,
        addSupplement,
        updateSupplement,
        deleteSupplement,
        togglePauseSupplement,
        setSupplementTolerance,
        applyQuickPack,
        incrementHabit,
        decrementHabit,
        toggleHabitCompleted,
        addHabit,
        updatePulse,
        addBiomarker,
        setTravelDays,
        toggleTravelExtraDay,
        togglePackedItem,
        restockUrgentItems,
        updateSettings,
        exportBackupString,
        importBackupString,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
