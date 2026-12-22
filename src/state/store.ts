/**
 * Module 6: Zustand store. Connects the pure game logic (game.ts) to the UI,
 * saved progress (progress.ts) and settings (settings.ts).
 */
import { create } from 'zustand';
import { dayNumber, getDailyLevel, getLevel } from '../data';
import { getTutorial } from '../tutorial';
import * as game from './game';
import { GameState } from './game';
import { emptyProgress, KeyValueStore, loadProgress, Progress, recordWin, saveProgress } from './progress';
import { loadSettings, saveSettings, Settings } from './settings';

export interface GameStore {
  game: GameState;
  progress: Progress;
  settings: Settings;
  /** Opens level n, keeping the current game if it is already that level and unfinished. */
  openLevel: (n: number) => void;
  /** Opens today's Daily Lantern, keeping today's game in progress if there is one. */
  openDaily: () => void;
  /** Starts tutorial n (1 or 2) from the beginning. */
  openTutorial: (n: number) => void;
  /** Marks both tutorials as done (the Skip button). */
  skipTutorials: () => void;
  restart: () => void;
  tap: (i: number) => void;
  beginDrag: (i: number) => void;
  dragOver: (i: number) => void;
  undo: () => void;
  hint: () => void;
  refillHearts: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetProgress: () => void;
}

export function createGameStore(storage: KeyValueStore, now: () => number = Date.now) {
  const initialProgress = loadProgress(storage);

  return create<GameStore>((set, get) => {
    /** Applies a game action and records progress if it just won. */
    const apply = (fn: (s: GameState) => GameState) => {
      const before = get().game;
      const after = fn(before);
      if (after === before) return;
      if (after.status === 'won' && before.status !== 'won') {
        const progress = recordWin(get().progress, {
          mode: after.mode,
          levelNumber: after.levelNumber,
          levelId: after.level.id,
          timeMs: game.elapsedMs(after, now()),
        });
        saveProgress(storage, progress);
        set({ game: after, progress });
      } else {
        set({ game: after });
      }
    };

    return {
      game: game.newGame(getLevel(initialProgress.currentLevel), 'levels', initialProgress.currentLevel, now()),
      progress: initialProgress,
      settings: loadSettings(storage),

      openLevel: (n) => {
        const g = get().game;
        if (g.mode === 'levels' && g.levelNumber === n && g.status !== 'won') return;
        set({ game: game.newGame(getLevel(n), 'levels', n, now()) });
      },
      openDaily: () => {
        const today = new Date(now());
        const day = dayNumber(today);
        const g = get().game;
        if (g.mode === 'daily' && g.levelNumber === day && g.status !== 'won') return;
        set({ game: game.newGame(getDailyLevel(today), 'daily', day, now()) });
      },
      openTutorial: (n) => {
        const t = getTutorial(n);
        set({ game: game.newGame(t.level, 'tutorial', t.number, now()) });
      },
      skipTutorials: () => {
        const progress = { ...get().progress, tutorialsDone: Math.max(get().progress.tutorialsDone, 2) };
        saveProgress(storage, progress);
        set({ progress });
      },
      restart: () => {
        const { mode, levelNumber, level } = get().game;
        set({ game: game.newGame(level, mode, levelNumber, now()) });
      },

      tap: (i) => apply((s) => game.tap(s, i, now())),
      beginDrag: (i) => apply((s) => game.beginDrag(s, i)),
      dragOver: (i) => apply((s) => game.dragOver(s, i)),
      undo: () => apply(game.undo),
      hint: () => apply((s) => game.hint(s, now())),
      refillHearts: () => apply(game.refillHearts),

      updateSettings: (patch) => {
        const settings = { ...get().settings, ...patch };
        saveSettings(storage, settings);
        set({ settings });
      },
      resetProgress: () => {
        const progress = emptyProgress();
        saveProgress(storage, progress);
        set({ progress, game: game.newGame(getLevel(1), 'levels', 1, now()) });
      },
    };
  });
}
