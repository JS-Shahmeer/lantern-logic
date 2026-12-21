import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkLevelShape,
  createBoard,
  findViolations,
  hasViolations,
  isSolved,
  neighbours,
  nextMark,
  setMark,
  toIndex,
  touches,
} from '../src/core/rules';
import { CROSS, EMPTY, LANTERN, Level } from '../src/core/types';

// 5x5, gardens = rows. Not a unique puzzle, but fine for rule checks.
const rowsLevel: Level = {
  id: 't',
  size: 5,
  regions: [0, 1, 2, 3, 4].map((r) => [r, r, r, r, r]),
  solution: [0, 2, 4, 1, 3],
  difficulty: 0,
};

const withLanterns = (cells: [number, number][]) => {
  let b = createBoard(5);
  for (const [r, c] of cells) b = setMark(b, toIndex(5, r, c), LANTERN);
  return b;
};

test('tap cycle goes empty -> cross -> lantern -> empty', () => {
  assert.equal(nextMark(EMPTY), CROSS);
  assert.equal(nextMark(CROSS), LANTERN);
  assert.equal(nextMark(LANTERN), EMPTY);
});

test('setMark never mutates the board', () => {
  const b = createBoard(5);
  const b2 = setMark(b, 3, LANTERN);
  assert.equal(b[3], EMPTY);
  assert.equal(b2[3], LANTERN);
});

test('touches and neighbours include diagonals', () => {
  assert.ok(touches(5, toIndex(5, 1, 1), toIndex(5, 2, 2)));
  assert.ok(!touches(5, toIndex(5, 1, 1), toIndex(5, 1, 3)));
  assert.ok(!touches(5, 7, 7));
  assert.equal(neighbours(5, toIndex(5, 0, 0)).length, 3);
  assert.equal(neighbours(5, toIndex(5, 2, 2)).length, 8);
});

test('finds two lanterns in the same column', () => {
  const v = findViolations(rowsLevel, withLanterns([[0, 1], [3, 1]]));
  assert.deepEqual(v.cols, [1]);
  assert.deepEqual(v.rows, []);
  assert.deepEqual(v.touching, []);
});

test('finds two lanterns in the same row and garden', () => {
  const v = findViolations(rowsLevel, withLanterns([[2, 0], [2, 3]]));
  assert.deepEqual(v.rows, [2]);
  assert.deepEqual(v.regions, [2]);
});

test('finds diagonal touching', () => {
  const v = findViolations(rowsLevel, withLanterns([[1, 1], [2, 2]]));
  assert.deepEqual(v.touching, [[toIndex(5, 1, 1), toIndex(5, 2, 2)]]);
  assert.ok(hasViolations(v));
});

test('isSolved needs exactly N lanterns and no broken rule', () => {
  const solution = withLanterns(rowsLevel.solution.map((c, r) => [r, c]));
  assert.ok(isSolved(rowsLevel, solution));
  assert.ok(!isSolved(rowsLevel, withLanterns([[0, 0], [1, 2]])));
  assert.ok(!isSolved(rowsLevel, withLanterns([[0, 0], [1, 1], [2, 4], [3, 2], [4, 3]])));
});

test('checkLevelShape accepts a good level and catches a broken one', () => {
  assert.deepEqual(checkLevelShape(rowsLevel), []);
  const broken: Level = { ...rowsLevel, solution: [0, 1, 2, 3, 4] };
  assert.ok(checkLevelShape(broken).includes('solution breaks a rule'));
  const split: Level = { ...rowsLevel, regions: rowsLevel.regions.map((row, r) => (r === 0 ? [0, 1, 0, 0, 0] : row)) };
  assert.ok(checkLevelShape(split).some((e) => e.includes('not connected')));
});
