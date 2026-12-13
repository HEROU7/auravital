import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppDataState } from '../types/models';
import { SEED_STATE } from '../data/seedData';

const STORAGE_KEY = '@auravital_local_db_v1';

export async function loadLocalState(): Promise<AppDataState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STATE));
      return SEED_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<AppDataState>;
    return {
      ...SEED_STATE,
      ...parsed,
      settings: {
        ...SEED_STATE.settings,
        ...(parsed.settings ?? {}),
        darkVariant: parsed.settings?.darkVariant ?? 'midnight',
      },
      waitingWindow: {
        ...SEED_STATE.waitingWindow,
        ...(parsed.waitingWindow ?? {}),
      },
    };
  } catch {
    return SEED_STATE;
  }
}

export async function saveLocalState(state: AppDataState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Graceful no-op if storage quota exceeded
  }
}

export function encodeLocalBackup(state: AppDataState): string {
  const payload = {
    app: 'AuraVital',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data: state,
  };
  return JSON.stringify(payload, null, 2);
}

export function decodeLocalBackup(raw: string): AppDataState | null {
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.app === 'AuraVital' && parsed?.data?.supplements) {
      return {
        ...SEED_STATE,
        ...parsed.data,
        settings: {
          ...SEED_STATE.settings,
          ...(parsed.data.settings ?? {}),
          darkVariant: parsed.data.settings?.darkVariant ?? 'midnight',
        },
      };
    }
    return null;
  } catch {
    return null;
  }
}
