/**
 * Module 6: Zustand store. Connects the pure game logic (game.ts) to the UI and saved progress.
 */
import { create } from 'zustand';
import { dayNumber, getDailyLevel, getLevel } from '../data';
import * as game from './game';
import { GameState } from './game';
import { KeyValueStore, loadProgress, Progress, recordWin, saveProgress } from './progress';

export interface GameStore {
  game: GameState;
  progress: Progress;
  startLevel: (n: number) => void;
  startDaily: () => void;
  restart: () => void;
  nextLevel: () => void;
  tap: (i: number) => void;
  beginDrag: (i: number) => void;
  dragOver: (i: number) => void;
  undo: () => void;
  hint: () => void;
  refillHearts: () => void;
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

      startLevel: (n) => set({ game: game.newGame(getLevel(n), 'levels', n, now()) }),
      startDaily: () => {
        const today = new Date(now());
        set({ game: game.newGame(getDailyLevel(today), 'daily', dayNumber(today), now()) });
      },
      restart: () => {
        const { mode, levelNumber, level } = get().game;
        set({ game: game.newGame(level, mode, levelNumber, now()) });
      },
      nextLevel: () => get().startLevel(get().progress.currentLevel),

      tap: (i) => apply((s) => game.tap(s, i, now())),
      beginDrag: (i) => apply((s) => game.beginDrag(s, i)),
      dragOver: (i) => apply((s) => game.dragOver(s, i)),
      undo: () => apply(game.undo),
      hint: () => apply((s) => game.hint(s, now())),
      refillHearts: () => apply(game.refillHearts),
    };
  });
}
