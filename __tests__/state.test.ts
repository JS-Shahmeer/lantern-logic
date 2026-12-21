import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toIndex } from '../src/core/rules';
import { CROSS, EMPTY, LANTERN, Level } from '../src/core/types';
import * as game from '../src/state/game';
import { emptyProgress, loadProgress, PROGRESS_KEY, recordWin, saveProgress, KeyValueStore } from '../src/state/progress';
import { generateLevel } from '../tools/generator/generator';

const level: Level = generateLevel(6, 21, 'L1');
const at = (r: number, c: number) => toIndex(level.size, r, c);
const solutionCell = (r: number) => at(r, level.solution[r]);

test('tap cycles cross, lantern, empty, with undo steps', () => {
  let s = game.newGame(level, 'levels', 1, 0);
  const i = solutionCell(0);
  s = game.tap(s, i, 1);
  assert.equal(s.board[i], CROSS);
  s = game.tap(s, i, 2);
  assert.equal(s.board[i], LANTERN);
  assert.deepEqual(s.event, { type: 'placed', index: i });
  s = game.tap(s, i, 3);
  assert.equal(s.board[i], EMPTY);
  s = game.undo(s);
  assert.equal(s.board[i], LANTERN);
});

test('a lantern on a lit cell short-circuits, costs a heart and leaves the board alone', () => {
  let s = game.newGame(level, 'levels', 1, 0);
  s = game.tap(game.tap(s, solutionCell(0), 0), solutionCell(0), 0);
  const lit = at(0, (level.solution[0] + 2) % level.size); // same row
  s = game.tap(game.tap(s, lit, 0), lit, 0); // cross, then try a lantern
  assert.deepEqual(s.event, { type: 'short-circuit', index: lit });
  assert.equal(s.hearts, game.MAX_HEARTS - 1);
  assert.equal(s.board[lit], CROSS);
});

test('three short circuits run out of hearts; refill brings them back', () => {
  let s = game.newGame(level, 'levels', 1, 0);
  s = game.tap(game.tap(s, solutionCell(0), 0), solutionCell(0), 0);
  const row0 = [...Array(level.size).keys()].map((c) => at(0, c)).filter((i) => i !== solutionCell(0));
  for (const i of row0.slice(0, 3)) s = game.tap(game.tap(s, i, 0), i, 0);
  assert.equal(s.status, 'out-of-hearts');
  assert.equal(game.tap(s, solutionCell(1), 0), s, 'no moves while out of hearts');
  s = game.refillHearts(s);
  assert.equal(s.status, 'playing');
  assert.equal(s.hearts, game.MAX_HEARTS);
});

test('placing every solution lantern wins', () => {
  let s = game.newGame(level, 'levels', 1, 1000);
  for (let r = 0; r < level.size; r++) s = game.tap(game.tap(s, solutionCell(r), 0), solutionCell(r), 5000);
  assert.equal(s.status, 'won');
  assert.deepEqual(s.event, { type: 'won', index: solutionCell(level.size - 1) });
  assert.equal(game.elapsedMs(s, 99999), 4000);
  assert.equal(game.tap(s, 0, 0), s, 'board is frozen after a win');
});

test('drag crosses empty cells only and is one undo step', () => {
  let s = game.newGame(level, 'levels', 1, 0);
  s = game.tap(game.tap(s, solutionCell(0), 0), solutionCell(0), 0);
  s = game.beginDrag(s, at(3, 0));
  s = game.dragOver(s, at(3, 1));
  s = game.dragOver(s, solutionCell(0)); // a lantern stays a lantern
  assert.equal(s.board[at(3, 0)], CROSS);
  assert.equal(s.board[at(3, 1)], CROSS);
  assert.equal(s.board[solutionCell(0)], LANTERN);
  s = game.undo(s);
  assert.equal(s.board[at(3, 0)], EMPTY);
  assert.equal(s.board[at(3, 1)], EMPTY);
});

test('hint removes a wrong lantern, then places the right ones, and can finish the level', () => {
  let s = game.newGame(level, 'levels', 1, 0);
  // Find a dark (unlit) wrong cell in row 0 to place a wrong lantern.
  const wrong = at(0, (level.solution[0] + 3) % level.size);
  s = game.tap(game.tap(s, wrong, 0), wrong, 0);
  s = game.hint(s, 0);
  assert.deepEqual(s.event, { type: 'hint', kind: 'remove', index: wrong });
  for (let k = 0; k < level.size; k++) s = game.hint(s, 0);
  assert.equal(s.status, 'won');
  assert.equal(s.hintsUsed, level.size + 1);
});

test('formatTime', () => {
  assert.equal(game.formatTime(0), '0:00');
  assert.equal(game.formatTime(83_400), '1:23');
});

test('progress: first solve advances, replay does not', () => {
  let p = emptyProgress();
  p = recordWin(p, { mode: 'levels', levelNumber: 1, levelId: 'L1', timeMs: 5000 });
  assert.equal(p.currentLevel, 2);
  assert.equal(p.solvedCount, 1);
  p = recordWin(p, { mode: 'levels', levelNumber: 1, levelId: 'L1', timeMs: 3000 });
  assert.equal(p.currentLevel, 2);
  assert.equal(p.solvedCount, 1);
  assert.equal(p.bestTimes.L1, 3000);
});

test('progress: daily streak counts consecutive days and resets after a gap', () => {
  let p = emptyProgress();
  p = recordWin(p, { mode: 'daily', levelNumber: 100, levelId: 'D1', timeMs: 1 });
  p = recordWin(p, { mode: 'daily', levelNumber: 101, levelId: 'D2', timeMs: 1 });
  assert.equal(p.dailyStreak, 2);
  p = recordWin(p, { mode: 'daily', levelNumber: 101, levelId: 'D2', timeMs: 1 });
  assert.equal(p.dailyStreak, 2, 'same day again does not count');
  p = recordWin(p, { mode: 'daily', levelNumber: 105, levelId: 'D6', timeMs: 1 });
  assert.equal(p.dailyStreak, 1);
  assert.equal(p.solvedCount, 3);
});

test('progress saves and loads, and survives bad data', () => {
  const map = new Map<string, string>();
  const store: KeyValueStore = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
  assert.deepEqual(loadProgress(store), emptyProgress());
  const p = { ...emptyProgress(), currentLevel: 7, solvedCount: 6 };
  saveProgress(store, p);
  assert.deepEqual(loadProgress(store), p);
  map.set(PROGRESS_KEY, '{not json');
  assert.deepEqual(loadProgress(store), emptyProgress());
});
