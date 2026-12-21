/**
 * Module 3: Solver.
 *  - countSolutions: backtracking, stops at `limit` (2 is enough to prove a level is unique)
 *  - findSolution: the first solution, or null
 *  - nextHint: what the Hint button does
 *  - rateDifficulty (rate.ts): a human-style solver that scores how hard a level is
 */
import { lanternCells, rowOf, colOf, toIndex } from '../rules';
import { Board, Level } from '../types';

export { rateDifficulty } from './rate';
export type { Rating, RuleName } from './rate';

/**
 * Counts solutions up to `limit`.
 * Goes row by row: each row takes one column that is unused, in an unused garden,
 * and at least 2 columns away from the previous row's lantern (the no-touch rule between rows).
 */
export function countSolutions(regions: number[][], limit = 2): number {
  const size = regions.length;
  const usedCol = new Array<boolean>(size).fill(false);
  const usedGarden = new Array<boolean>(size).fill(false);
  let found = 0;
  const go = (row: number, prevCol: number): void => {
    if (row === size) {
      found++;
      return;
    }
    for (let c = 0; c < size && found < limit; c++) {
      const g = regions[row][c];
      if (usedCol[c] || usedGarden[g] || Math.abs(c - prevCol) < 2) continue;
      usedCol[c] = usedGarden[g] = true;
      go(row + 1, c);
      usedCol[c] = usedGarden[g] = false;
    }
  };
  go(0, -9);
  return found;
}

/** The first solution found, as solution[row] = col, or null if there is none. */
export function findSolution(regions: number[][]): number[] | null {
  const size = regions.length;
  const usedCol = new Array<boolean>(size).fill(false);
  const usedGarden = new Array<boolean>(size).fill(false);
  const cols: number[] = [];
  const go = (row: number, prevCol: number): boolean => {
    if (row === size) return true;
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

export type Hint =
  | { kind: 'remove'; index: number } // a lantern that is in the wrong place
  | { kind: 'place'; index: number } // a cell where a lantern belongs
  | null; // nothing to suggest: the level is solved

/**
 * The Hint button: first take away a misplaced lantern if there is one,
 * otherwise show the next missing lantern from the solution (top row first).
 */
export function nextHint(level: Level, board: Board): Hint {
  const { size, solution } = level;
  const wrong = lanternCells(board).find((i) => solution[rowOf(size, i)] !== colOf(size, i));
  if (wrong !== undefined) return { kind: 'remove', index: wrong };
  for (let r = 0; r < size; r++) {
    const i = toIndex(size, r, solution[r]);
    if (board[i] !== 2) return { kind: 'place', index: i };
  }
  return null;
}
