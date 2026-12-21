import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cellDistance, computeLight, isShortCircuit } from '../src/core/lighting';
import { createBoard, setMark, toIndex } from '../src/core/rules';
import { LANTERN, Level } from '../src/core/types';
import { generateLevel } from '../tools/generator/generator';

const rowsLevel: Level = {
  id: 't',
  size: 5,
  regions: [0, 1, 2, 3, 4].map((r) => [r, r, r, r, r]),
  solution: [0, 2, 4, 1, 3],
  difficulty: 0,
};

test('a lantern lights its row, column, neighbours and garden', () => {
  const i = toIndex(5, 2, 2);
  const light = computeLight(rowsLevel, setMark(createBoard(5), i, LANTERN));
  assert.equal(light.rowBeam.size, 4);
  assert.equal(light.colBeam.size, 4);
  assert.equal(light.glow.size, 8);
  assert.ok(!light.lit.has(i), 'the lantern cell itself is not lit');
  // Row 2 + column 2 + the 4 diagonal neighbours = 12 lit cells (garden = row here).
  assert.equal(light.lit.size, 12);
  assert.equal(light.shadow.length, 25 - 1 - 12);
  assert.ok(light.shadow.includes(toIndex(5, 0, 0)));
});

test('placing on a lit cell is a short circuit, on a shadow cell it is not', () => {
  const board = setMark(createBoard(5), toIndex(5, 2, 2), LANTERN);
  assert.ok(isShortCircuit(rowsLevel, board, toIndex(5, 2, 4)));
  assert.ok(isShortCircuit(rowsLevel, board, toIndex(5, 3, 3)));
  assert.ok(!isShortCircuit(rowsLevel, board, toIndex(5, 0, 0)));
});

test('on the solved board every non-lantern cell is lit', () => {
  const level = generateLevel(7, 11, 'x');
  let board = createBoard(7);
  level.solution.forEach((c, r) => (board = setMark(board, toIndex(7, r, c), LANTERN)));
  assert.equal(computeLight(level, board).shadow.length, 0);
});

test('distances for animations', () => {
  assert.equal(cellDistance(5, toIndex(5, 0, 0), toIndex(5, 2, 3)), 5);
  assert.equal(cellDistance(5, toIndex(5, 0, 0), toIndex(5, 2, 3), 'chebyshev'), 3);
});

test('computeLight is fast enough to run on every tap (10x10, under 1 ms)', () => {
  const level = generateLevel(10, 5, 'x');
  let board = createBoard(10);
  level.solution.slice(0, 6).forEach((c, r) => (board = setMark(board, toIndex(10, r, c), LANTERN)));
  const runs = 500;
  const t = performance.now();
  for (let k = 0; k < runs; k++) computeLight(level, board);
  const avg = (performance.now() - t) / runs;
  assert.ok(avg < 1, `average ${avg.toFixed(3)} ms`);
});
