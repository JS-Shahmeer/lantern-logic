/**
 * Module 4: Level generator (logic).
 *  1. place a valid solution (one lantern per row and column, none touching)
 *  2. grow one garden from each lantern until the grid is full
 *  3. keep the level only if it has exactly one solution
 *  4. optionally keep it only if a person can solve it without guessing
 *  5. score its difficulty
 */
import { checkLevelShape } from '../../src/core/rules';
import { countSolutions, rateDifficulty } from '../../src/core/solver';
import { createRng, randomInt, Rng, shuffle } from '../../src/core/random';
import { Level } from '../../src/core/types';

/** A random permutation where neighbouring rows are at least 2 columns apart. */
export function placeSolution(size: number, rng: Rng): number[] {
  const cols: number[] = [];
  const used = new Array<boolean>(size).fill(false);
  const go = (row: number): boolean => {
    if (row === size) return true;
    for (const c of shuffle([...Array(size).keys()], rng)) {
      if (used[c] || (row > 0 && Math.abs(c - cols[row - 1]) < 2)) continue;
      used[c] = true;
      cols[row] = c;
      if (go(row + 1)) return true;
      used[c] = false;
    }
    return false;
  };
  if (!go(0)) throw new Error(`no solution layout exists for size ${size}`);
  return cols;
}

/** Grows garden r from the lantern in row r, one random neighbouring cell at a time. */
export function growGardens(size: number, solution: number[], rng: Rng): number[][] {
  const g = Array.from({ length: size }, () => new Array<number>(size).fill(-1));
  solution.forEach((c, r) => (g[r][c] = r));
  let left = size * size - size;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (left > 0) {
    const frontier: [number, number, number[]][] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (g[r][c] >= 0) continue;
        const next: number[] = [];
        for (const [dr, dc] of dirs) {
          const y = r + dr;
          const x = c + dc;
          if (y >= 0 && x >= 0 && y < size && x < size && g[y][x] >= 0) next.push(g[y][x]);
        }
        if (next.length) frontier.push([r, c, next]);
      }
    }
    const [r, c, next] = frontier[randomInt(rng, frontier.length)];
    g[r][c] = next[randomInt(rng, next.length)];
    left--;
  }
  return g;
}

/** First solution that differs from `solution`, or null if `solution` is the only one. */
export function findOtherSolution(regions: number[][], solution: number[]): number[] | null {
  const size = regions.length;
  const usedCol = new Array<boolean>(size).fill(false);
  const usedGarden = new Array<boolean>(size).fill(false);
  const cols: number[] = [];
  const go = (row: number, prevCol: number): boolean => {
    if (row === size) return cols.some((c, r) => c !== solution[r]);
    for (let c = 0; c < size; c++) {
      const g = regions[row][c];
      if (usedCol[c] || usedGarden[g] || Math.abs(c - prevCol) < 2) continue;
      usedCol[c] = usedGarden[g] = true;
      cols[row] = c;
      if (go(row + 1, c)) return true;
      usedCol[c] = usedGarden[g] = false;
    }
    return false;
  };
  return go(0, -9) ? cols.slice() : null;
}

function gardenStaysConnected(regions: number[][], g: number, without: [number, number]): boolean {
  const size = regions.length;
  const cells: [number, number][] = [];
  regions.forEach((row, r) => row.forEach((v, c) => v === g && !(r === without[0] && c === without[1]) && cells.push([r, c])));
  if (!cells.length) return false;
  const key = (r: number, c: number) => r * size + c;
  const seen = new Set([key(...cells[0])]);
  const stack = [cells[0]];
  while (stack.length) {
    const [r, c] = stack.pop()!;
    for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (y < 0 || x < 0 || y >= size || x >= size || regions[y][x] !== g) continue;
      if (y === without[0] && x === without[1]) continue;
      const k = key(y, x);
      if (!seen.has(k)) {
        seen.add(k);
        stack.push([y, x]);
      }
    }
  }
  return seen.size === cells.length;
}

/**
 * Reshapes gardens until `solution` is the only solution.
 * Each round finds another solution and moves one of its cells into a neighbouring garden,
 * which breaks that solution and never touches the intended one.
 * Returns false if it gets stuck within `maxRounds`.
 */
export function makeUnique(regions: number[][], solution: number[], rng: Rng, maxRounds = 400): boolean {
  const size = regions.length;
  for (let round = 0; round < maxRounds; round++) {
    const other = findOtherSolution(regions, solution);
    if (!other) return true;
    const cells = shuffle(
      other.flatMap((c, r) => (c !== solution[r] ? [[r, c] as [number, number]] : [])),
      rng,
    );
    let moved = false;
    for (const [r, c] of cells) {
      const from = regions[r][c];
      const targets = shuffle(
        [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]
          .filter(([y, x]) => y >= 0 && x >= 0 && y < size && x < size && regions[y][x] !== from)
          .map(([y, x]) => regions[y][x]),
        rng,
      );
      if (!targets.length || !gardenStaysConnected(regions, from, [r, c])) continue;
      regions[r][c] = targets[0];
      moved = true;
      break;
    }
    if (!moved) return false;
  }
  return findOtherSolution(regions, solution) === null;
}

export interface GenerateOptions {
  /** Only accept levels a person can solve without guessing. Default true. */
  requireLogic?: boolean;
  /** Give up after this many fresh layouts. Default 2,000. */
  maxTries?: number;
}

export function generateLevel(size: number, seed: number, id: string, opts: GenerateOptions = {}): Level {
  const { requireLogic = true, maxTries = 2_000 } = opts;
  const rng = createRng(seed);
  for (let t = 0; t < maxTries; t++) {
    const solution = placeSolution(size, rng);
    const regions = growGardens(size, solution, rng);
    if (!makeUnique(regions, solution, rng)) continue;
    if (countSolutions(regions, 2) !== 1) continue;
    const rating = rateDifficulty(regions);
    if (requireLogic && !rating.solved) continue;
    const level: Level = { id, size, regions, solution, difficulty: rating.score };
    const errors = checkLevelShape(level);
    if (errors.length) throw new Error(`generator produced a bad level: ${errors.join(', ')}`);
    return level;
  }
  throw new Error(`could not generate a ${size}x${size} level from seed ${seed} in ${maxTries} tries`);
}

/** Grid size for level number n (1-based), following the design doc's curve. */
export function sizeForLevel(n: number): number {
  if (n <= 5) return 5;
  if (n <= 30) return 6;
  if (n <= 80) return 7;
  if (n <= 200) return 8;
  return n % 2 ? 9 : 10;
}
