export type LanguageCode = 'es' | 'en' | 'fr' | 'it' | 'pt' | 'de';

export type ThemeMode = 'light' | 'dark' | 'system';

export type DarkVariant = 'midnight' | 'obsidian' | 'titanium';

export type SupplementForm = 'capsule' | 'tablet' | 'dropper' | 'gummy' | 'scoop';

export type SupplementColor = 'gold' | 'sage' | 'white' | 'amber';

export type FrequencyType = 'daily' | 'cycle_5_2' | 'as_needed';

export type AbsorptionRule = 'with_food' | 'fasting' | 'avoid_coffee';

export type ToleranceFeeling = 'good' | 'heavy' | 'nausea' | 'energized';

export interface Supplement {
  id: string;
  name: string;
  dosage: string;
  doseCount: number;
  unitLabel: string;
  form: SupplementForm;
  color: SupplementColor;
  frequency: FrequencyType;
  maxDailyAsNeeded?: number;
  time: string; // e.g. "08:00"
  timingLabel: string; // e.g. "Con comida"
  absorptionRule: AbsorptionRule;
  waitingWindowMinutes?: number;
  waitingWindowAvoid?: string;
  stock: number;
  initialStock: number;
  lowStockThreshold: number;
  expiryDate: string; // e.g. "10/2027"
  bottlePrice: number;
  paused: boolean;
  takenToday: boolean;
  asNeededTakenToday: number;
  lastTakenIso?: string;
  missedDoseRule: string;
  tolerance?: ToleranceFeeling;
  frontPhotoUri?: string;
  labelPhotoUri?: string;
}

export interface Habit {
  id: string;
  title: string;
  subtitle: string;
  type: 'counter' | 'check' | 'timer';
  targetValue: number;
  currentValue: number;
  unit?: string;
  durationSeconds?: number;
  completedToday: boolean;
  icon: 'water' | 'sun' | 'sparkle' | 'stretch' | 'walk' | 'sleep';
}

export interface Biomarker {
  id: string;
  name: string;
  value: number;
  unit: string;
  status: 'optimal' | 'low' | 'high';
  date: string;
}

export interface DailyPulse {
  energy: number; // 1-5
  mood: number; // 1-5
  updatedAt: string;
}

export interface AppSettings {
  theme: ThemeMode;
  darkVariant: DarkVariant;
  language: LanguageCode;
  biometricLock: boolean;
  notificationsEnabled: boolean;
  isPro: boolean;
  hasCompletedOnboarding: boolean;
  profileName: string;
  streakDays: number;
}

export interface WaitingWindowState {
  supplementId: string;
  supplementName: string;
  avoidText: string;
  remainingSeconds: number;
  active: boolean;
}

export interface AppDataState {
  supplements: Supplement[];
  habits: Habit[];
  biomarkers: Biomarker[];
  pulse: DailyPulse;
  settings: AppSettings;
  waitingWindow: WaitingWindowState;
  adherenceHistory: number[]; // 21 days values 0..3
  travelDays: number;
  travelExtraDay: boolean;
  packedIds: string[];
}

export type RootTab = 'today' | 'cabinet' | 'progress' | 'settings';

export type ModalRoute =
  | null
  | { name: 'detail'; supplementId: string }
  | { name: 'editor'; supplementId?: string }
  | { name: 'travel'; initialTab: 'travel' | 'restock' }
  | { name: 'paywall' }
  | { name: 'habitEditor' }
  | { name: 'biomarkerEditor' };
