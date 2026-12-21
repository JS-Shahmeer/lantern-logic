/** Player settings, saved on the device next to progress. */
import { KeyValueStore } from './progress';

export interface Settings {
  sound: boolean;
  haptics: boolean;
  /** Turns off beam sweeps, shakes, ripples and fireflies (also follows the phone's reduce-motion setting). */
  reduceEffects: boolean;
}

export const SETTINGS_KEY = 'lantern-logic/settings/v1';

export const defaultSettings = (): Settings => ({ sound: true, haptics: true, reduceEffects: false });

export function loadSettings(store: KeyValueStore): Settings {
  try {
    const raw = store.getItem(SETTINGS_KEY);
    return raw ? { ...defaultSettings(), ...(JSON.parse(raw) as Partial<Settings>) } : defaultSettings();
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(store: KeyValueStore, settings: Settings): void {
  try {
    store.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Best-effort, like progress.
  }
}
