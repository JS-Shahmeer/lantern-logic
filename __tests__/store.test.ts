import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toIndex } from '../src/core/rules';
import { feedbackFor } from '../src/feedback/events';
import * as game from '../src/state/game';
import { KeyValueStore, loadProgress } from '../src/state/progress';
import { loadSettings } from '../src/state/settings';
import { createGameStore } from '../src/state/store';

const memoryStore = (): KeyValueStore & { map: Map<string, string> } => {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
};

/** Solves the store's current game by tapping every solution cell twice (cross, then lantern). */
function solve(store: ReturnType<typeof createGameStore>) {
  const { level } = store.getState().game;
  level.solution.forEach((c, r) => {
    const i = toIndex(level.size, r, c);
    store.getState().tap(i);
    store.getState().tap(i);
  });
}

test('openLevel keeps an unfinished game and replaces a won one', () => {
  const store = createGameStore(memoryStore(), () => 1000);
  store.getState().openLevel(1);
  store.getState().tap(0);
  const before = store.getState().game;
  store.getState().openLevel(1);
  assert.equal(store.getState().game, before, 'same unfinished level is kept');
  solve(store);
  assert.equal(store.getState().game.status, 'won');
  store.getState().openLevel(1);
  assert.equal(store.getState().game.status, 'playing', 'won level reopens fresh');
});

test('winning saves progress to storage', () => {
  const storage = memoryStore();
  const store = createGameStore(storage, () => 1000);
  solve(store);
  assert.equal(store.getState().progress.currentLevel, 2);
  assert.equal(loadProgress(storage).currentLevel, 2);
  // A new store (app restart) starts at the saved level.
  assert.equal(createGameStore(storage).getState().game.levelNumber, 2);
});

test('daily wins count toward the streak', () => {
  const store = createGameStore(memoryStore(), () => new Date(2026, 11, 22, 12).getTime());
  store.getState().openDaily();
  assert.equal(store.getState().game.mode, 'daily');
  solve(store);
  assert.equal(store.getState().progress.dailyStreak, 1);
});

test('settings and reset are saved', () => {
  const storage = memoryStore();
  const store = createGameStore(storage);
  store.getState().updateSettings({ sound: false });
  assert.equal(loadSettings(storage).sound, false);
  solve(store);
  store.getState().resetProgress();
  assert.equal(store.getState().progress.currentLevel, 1);
  assert.equal(loadProgress(storage).solvedCount, 0);
});

test('feedback: chimes rise with each lantern, errors fizzle, wins play the win sound', () => {
  const store = createGameStore(memoryStore());
  const { level } = store.getState().game;
  const first = toIndex(level.size, 0, level.solution[0]);
  store.getState().tap(first);
  assert.deepEqual(feedbackFor(store.getState().game), { sound: { kind: 'effect', name: 'mark' }, haptic: 'selection' });
  store.getState().tap(first);
  assert.deepEqual(feedbackFor(store.getState().game), { sound: { kind: 'chime', n: 0 }, haptic: 'light' });
  const lit = toIndex(level.size, 0, (level.solution[0] + 2) % level.size);
  store.getState().tap(lit);
  store.getState().tap(lit);
  assert.deepEqual(feedbackFor(store.getState().game), { sound: { kind: 'effect', name: 'fizzle' }, haptic: 'error' });
  const won = game.newGame(level, 'levels', 1, 0);
  let s = won;
  level.solution.forEach((c, r) => {
    const i = toIndex(level.size, r, c);
    s = game.tap(game.tap(s, i, 0), i, 0);
  });
  assert.deepEqual(feedbackFor(s), { sound: { kind: 'effect', name: 'win' }, haptic: 'success' });
});
