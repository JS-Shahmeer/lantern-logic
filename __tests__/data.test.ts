import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkLevelShape } from '../src/core/rules';
import { countSolutions } from '../src/core/solver';
import { decodeLevel, encodeLevel, LevelPack } from '../src/data/format';
import { generateLevel } from '../tools/generator/generator';

const load = (file: string) =>
  JSON.parse(readFileSync(join(__dirname, '..', 'src', 'data', file), 'utf8')) as LevelPack;

test('encode and decode round-trip a level', () => {
  const level = generateLevel(10, 8, 'x');
  assert.deepEqual(decodeLevel(encodeLevel(level)), level);
});

for (const file of ['levels.json', 'daily.json']) {
  test(`${file}: every level is valid and has exactly one solution`, () => {
    const pack = load(file);
    assert.equal(pack.version, 1);
    assert.ok(pack.levels.length > 0);
    const ids = new Set<string>();
    for (const stored of pack.levels) {
      const level = decodeLevel(stored);
      assert.deepEqual(checkLevelShape(level), [], `${level.id} shape`);
      assert.equal(countSolutions(level.regions, 2), 1, `${level.id} not unique`);
      assert.ok(!ids.has(level.id), `duplicate id ${level.id}`);
      ids.add(level.id);
    }
  });
}

test('levels.json follows the size curve: 5x5 first, then growing', () => {
  const sizes = load('levels.json').levels.map((l) => l.size);
  assert.equal(sizes[0], 5);
  for (let i = 1; i < Math.min(sizes.length, 200); i++) assert.ok(sizes[i] >= sizes[i - 1]);
});
