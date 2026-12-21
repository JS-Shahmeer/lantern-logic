/**
 * Module 1: Rules.
 * The board model and the four rules: one lantern per row, per column and per garden,
 * and no two lanterns touching (diagonals included).
 */
import { Board, CROSS, EMPTY, LANTERN, Level, Mark } from '../types';

export const toIndex = (size: number, row: number, col: number): number => row * size + col;
export const rowOf = (size: number, i: number): number => Math.floor(i / size);
export const colOf = (size: number, i: number): number => i % size;
export const regionOf = (level: Level, i: number): number =>
  level.regions[rowOf(level.size, i)][colOf(level.size, i)];

/** True when two different cells touch, diagonals included. */
export function touches(size: number, a: number, b: number): boolean {
  if (a === b) return false;
  return (
    Math.abs(rowOf(size, a) - rowOf(size, b)) <= 1 &&
    Math.abs(colOf(size, a) - colOf(size, b)) <= 1
  );
}

/** Indices of the (up to 8) cells around cell i. */
export function neighbours(size: number, i: number): number[] {
  const r = rowOf(size, i);
  const c = colOf(size, i);
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const y = r + dr;
      const x = c + dc;
      if (y >= 0 && x >= 0 && y < size && x < size) out.push(toIndex(size, y, x));
    }
  }
  return out;
}

export function createBoard(size: number): Board {
  return new Array<Mark>(size * size).fill(EMPTY);
}

/** Tap cycle: empty -> cross -> lantern -> empty. */
export function nextMark(mark: Mark): Mark {
  if (mark === EMPTY) return CROSS;
  if (mark === CROSS) return LANTERN;
  return EMPTY;
}

/** Returns a new board with cell i set to `mark`. Never mutates the input. */
export function setMark(board: Board, i: number, mark: Mark): Board {
  if (board[i] === mark) return board;
  const next = board.slice();
  next[i] = mark;
  return next;
}

export function lanternCells(board: Board): number[] {
  const out: number[] = [];
  board.forEach((m, i) => {
    if (m === LANTERN) out.push(i);
  });
  return out;
}

export interface Violations {
  /** Rows holding more than one lantern. */
  rows: number[];
  cols: number[];
  regions: number[];
  /** Pairs of lanterns that touch, each pair listed once with the lower index first. */
  touching: [number, number][];
}

export function findViolations(level: Level, board: Board): Violations {
  const { size } = level;
  const rowCount = new Array<number>(size).fill(0);
  const colCount = new Array<number>(size).fill(0);
  const regionCount = new Array<number>(size).fill(0);
  const lamps = lanternCells(board);
  for (const i of lamps) {
    rowCount[rowOf(size, i)]++;
    colCount[colOf(size, i)]++;
    regionCount[regionOf(level, i)]++;
  }
  const over = (counts: number[]) => counts.flatMap((n, k) => (n > 1 ? [k] : []));
  const touching: [number, number][] = [];
  for (let a = 0; a < lamps.length; a++) {
    for (let b = a + 1; b < lamps.length; b++) {
      if (touches(size, lamps[a], lamps[b])) touching.push([lamps[a], lamps[b]]);
    }
  }
  return { rows: over(rowCount), cols: over(colCount), regions: over(regionCount), touching };
}

export function hasViolations(v: Violations): boolean {
  return v.rows.length + v.cols.length + v.regions.length + v.touching.length > 0;
}

/** A level is solved when there are exactly `size` lanterns and no rule is broken. */
export function isSolved(level: Level, board: Board): boolean {
  if (lanternCells(board).length !== level.size) return false;
  return !hasViolations(findViolations(level, board));
}

/**
 * Checks a level's shape: a size x size grid, every garden 0..size-1 present and connected,
 * and a solution that obeys the rules. Used by tests and the generator.
 */
export function checkLevelShape(level: Level): string[] {
  const errors: string[] = [];
  const { size, regions, solution } = level;
  if (regions.length !== size || regions.some((row) => row.length !== size)) {
    errors.push('regions is not size x size');
    return errors;
  }
  for (let g = 0; g < size; g++) {
    const cells: number[] = [];
    regions.forEach((row, r) => row.forEach((v, c) => v === g && cells.push(toIndex(size, r, c))));
    if (!cells.length) {
      errors.push(`garden ${g} is empty`);
      continue;
    }
    const seen = new Set([cells[0]]);
    const stack = [cells[0]];
    while (stack.length) {
      const i = stack.pop()!;
      const r = rowOf(size, i);
      const c = colOf(size, i);
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (y < 0 || x < 0 || y >= size || x >= size || regions[y][x] !== g) continue;
        const j = toIndex(size, y, x);
        if (!seen.has(j)) {
          seen.add(j);
          stack.push(j);
        }
      }
    }
    if (seen.size !== cells.length) errors.push(`garden ${g} is not connected`);
  }
  if (solution.length !== size) {
    errors.push('solution length is not size');
  } else {
    const board = createBoard(size);
    solution.forEach((c, r) => (board[toIndex(size, r, c)] = LANTERN));
    if (!isSolved(level, board)) errors.push('solution breaks a rule');
  }
  return errors;
}
