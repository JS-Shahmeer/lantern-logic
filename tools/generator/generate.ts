/**
 * Builds the level packs the app ships with.
 *
 *   npm run generate                       # 1,000 levels + 365 daily puzzles
 *   npm run generate -- --count 300 --daily 100 --seed 42
 *
 * Writes src/data/levels.json and src/data/daily.json.
 * The same seed always produces the same files.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { encodeLevel, LevelPack } from '../../src/data/format';
import { Level } from '../../src/core/types';
import { generateLevel, sizeForLevel } from './generator';

function arg(name: string, fallback: number): number {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? Number(process.argv[i + 1]) : fallback;
}

const count = arg('count', 1000);
const dailyCount = arg('daily', 365);
const seed = arg('seed', 2026);
const DAILY_SIZE = 7;
const outDir = join(__dirname, '..', '..', 'src', 'data');

const started = Date.now();

// Main levels: generate per size band, then sort each band easiest first.
const bands = new Map<number, number[]>(); // size -> level numbers in that band
for (let n = 1; n <= count; n++) {
  const size = sizeForLevel(n);
  // 9x9 and 10x10 alternate in the endless band; group them as one band.
  const band = size >= 9 ? 9 : size;
  if (!bands.has(band)) bands.set(band, []);
  bands.get(band)!.push(n);
}

const levels: Level[] = [];
for (const [, numbers] of [...bands.entries()].sort((a, b) => a[0] - b[0])) {
  const made = numbers.map((n) => generateLevel(sizeForLevel(n), seed * 100_003 + n, `L${n}`));
  // Endless band keeps alternating sizes; smaller bands sort by difficulty.
  if (made[0].size < 9) made.sort((a, b) => a.difficulty - b.difficulty);
  levels.push(...made);
  const label = made[0].size >= 9 ? '9x9 and 10x10' : `${made[0].size}x${made[0].size}`;
  process.stdout.write(`  ${label}: ${made.length} levels\n`);
}
levels.forEach((l, i) => (l.id = `L${i + 1}`));

const daily: Level[] = [];
for (let d = 0; d < dailyCount; d++) {
  daily.push(generateLevel(DAILY_SIZE, seed * 7_919 + 500_000 + d, `D${d + 1}`));
}

const write = (file: string, list: Level[]) => {
  const pack: LevelPack = { version: 1, levels: list.map(encodeLevel) };
  writeFileSync(join(outDir, file), JSON.stringify(pack) + '\n');
};
write('levels.json', levels);
write('daily.json', daily);

console.log(`Wrote ${levels.length} levels and ${daily.length} daily puzzles in ${((Date.now() - started) / 1000).toFixed(1)}s`);
