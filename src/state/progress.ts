/**
 * Module 6: Saved progress (pure logic + a small storage interface).
 * The app passes in a store backed by expo-sqlite (storage.ts); tests pass in a Map.
 */
import { Mode } from './game';

export interface Progress {
  /** The next unsolved level number, 1-based. */
  currentLevel: number;
  /** Total puzzles solved, levels and daily. Lights windows in the night city. */
  solvedCount: number;
  /** Best time in ms per level id. */
  bestTimes: Record<string, number>;
  dailyStreak: number;
  /** Day number of the last Daily Lantern solved. */
  lastDailyDay: number | null;
  /** How many tutorial levels have been finished (0, 1 or 2). */
  tutorialsDone: number;
}

export const PROGRESS_KEY = 'lantern-logic/progress/v1';

export const emptyProgress = (): Progress => ({
  currentLevel: 1,
  solvedCount: 0,
  bestTimes: {},
  dailyStreak: 0,
  lastDailyDay: null,
  tutorialsDone: 0,
});

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function loadProgress(store: KeyValueStore): Progress {
  try {
    const raw = store.getItem(PROGRESS_KEY);
    if (!raw) return emptyProgress();
    return { ...emptyProgress(), ...(JSON.parse(raw) as Partial<Progress>) };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(store: KeyValueStore, progress: Progress): void {
  try {
    store.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Saving is best-effort: a failed write must never break the game.
  }
}

export interface Win {
  mode: Mode;
  /** Level number for 'levels', day number for 'daily', tutorial number for 'tutorial'. */
  levelNumber: number;
  levelId: string;
  timeMs: number;
}

/** Returns new progress after a win. Replaying an old level or today's daily again counts no extra solve. */
export function recordWin(p: Progress, win: Win): Progress {
  const best = p.bestTimes[win.levelId];
  const bestTimes = best === undefined || win.timeMs < best ? { ...p.bestTimes, [win.levelId]: win.timeMs } : p.bestTimes;

  if (win.mode === 'tutorial') {
    return { ...p, tutorialsDone: Math.max(p.tutorialsDone, win.levelNumber) };
  }

  if (win.mode === 'levels') {
    const firstSolve = win.levelNumber === p.currentLevel;
    return {
      ...p,
      bestTimes,
      currentLevel: firstSolve ? p.currentLevel + 1 : p.currentLevel,
      solvedCount: firstSolve ? p.solvedCount + 1 : p.solvedCount,
    };
  }

  if (p.lastDailyDay === win.levelNumber) return { ...p, bestTimes };
  const continues = p.lastDailyDay === win.levelNumber - 1;
  return {
    ...p,
    bestTimes,
    solvedCount: p.solvedCount + 1,
    dailyStreak: continues ? p.dailyStreak + 1 : 1,
    lastDailyDay: win.levelNumber,
  };
}
