import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countSolutions, findSolution, nextHint, rateDifficulty } from '../src/core/solver';
import { createBoard, setMark, toIndex } from '../src/core/rules';
import { LANTERN } from '../src/core/types';
import { generateLevel } from '../tools/generator/generator';

test('a level where every garden is a row has many solutions', () => {
  const regions = [0, 1, 2, 3, 4].map((r) => [r, r, r, r, r]);
  assert.equal(countSolutions(regions, 2), 2);
  assert.ok(countSolutions(regions, 100) > 2);
});

test('generated levels have exactly one solution, and the solver finds it', () => {
  for (const size of [5, 6, 7, 8]) {
    const level = generateLevel(size, 100 + size, 'x');
    assert.equal(countSolutions(level.regions, 2), 1);
    assert.deepEqual(findSolution(level.regions), level.solution);
  }
});

test('solves a 10x10 level in under 50 ms', () => {
  const level = generateLevel(10, 77, 'x');
  const t = performance.now();
  const sol = findSolution(level.regions);
  const n = countSolutions(level.regions, 2);
  const ms = performance.now() - t;
  assert.deepEqual(sol, level.solution);
  assert.equal(n, 1);
  assert.ok(ms < 50, `${ms.toFixed(1)} ms`);
});

test('hint removes a misplaced lantern first, then places the next one, then stops', () => {
  const level = generateLevel(6, 3, 'x');
  const { size, solution } = level;
  const wrongCol = (solution[0] + 3) % size;
  let board = setMark(createBoard(size), toIndex(size, 0, wrongCol), LANTERN);
  assert.deepEqual(nextHint(level, board), { kind: 'remove', index: toIndex(size, 0, wrongCol) });

  board = createBoard(size);
  assert.deepEqual(nextHint(level, board), { kind: 'place', index: toIndex(size, 0, solution[0]) });

  solution.forEach((c, r) => (board = setMark(board, toIndex(size, r, c), LANTERN)));
  assert.equal(nextHint(level, board), null);
});

test('the rating solver can solve generated levels without guessing', () => {
  for (const size of [5, 7, 9]) {
    const level = generateLevel(size, 9 + size, 'x');
    const rating = rateDifficulty(level.regions);
    assert.ok(rating.solved);
    assert.equal(rating.score, level.difficulty);
    assert.ok(rating.uses.single >= size);
  }
});
