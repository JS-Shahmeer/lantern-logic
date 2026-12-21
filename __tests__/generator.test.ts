import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLevelShape } from '../src/core/rules';
import { countSolutions } from '../src/core/solver';
import { createRng } from '../src/core/random';
import { generateLevel, growGardens, placeSolution, sizeForLevel } from '../tools/generator/generator';

test('placeSolution gives one lantern per column with neighbouring rows 2+ apart', () => {
  const rng = createRng(1);
  for (const size of [5, 8, 10]) {
    const sol = placeSolution(size, rng);
    assert.equal(new Set(sol).size, size);
    for (let r = 1; r < size; r++) assert.ok(Math.abs(sol[r] - sol[r - 1]) >= 2);
  }
});

test('growGardens fills the grid with connected gardens, one per lantern', () => {
  const rng = createRng(2);
  const sol = placeSolution(7, rng);
  const regions = growGardens(7, sol, rng);
  assert.ok(regions.flat().every((g) => g >= 0 && g < 7));
  assert.deepEqual(checkLevelShape({ id: 'x', size: 7, regions, solution: sol, difficulty: 0 }), []);
});

test('every size makes a valid, unique level', () => {
  for (const size of [5, 6, 7, 8, 9, 10]) {
    const level = generateLevel(size, 1000 + size, `S${size}`);
    assert.equal(level.size, size);
    assert.deepEqual(checkLevelShape(level), []);
    assert.equal(countSolutions(level.regions, 2), 1);
  }
});

test('the same seed always builds the same level', () => {
  assert.deepEqual(generateLevel(8, 42, 'a'), generateLevel(8, 42, 'a'));
  assert.notDeepEqual(generateLevel(8, 42, 'a').regions, generateLevel(8, 43, 'a').regions);
});

test('size curve matches the design doc', () => {
  assert.equal(sizeForLevel(1), 5);
  assert.equal(sizeForLevel(6), 6);
  assert.equal(sizeForLevel(31), 7);
  assert.equal(sizeForLevel(81), 8);
  assert.ok([9, 10].includes(sizeForLevel(201)));
});
