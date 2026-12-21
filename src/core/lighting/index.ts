/**
 * Module 2: Lighting — the "Light the dark" hook.
 * Every lantern rules out cells, and those cells are shown as lit:
 *  - beams along its row and its column
 *  - glow on its 8 neighbours
 *  - a soft wash over the rest of its garden
 * Cells that stay dark ("shadow cells") are the only places a lantern can still go.
 */
import { colOf, neighbours, regionOf, rowOf, toIndex } from '../rules';
import { Board, LANTERN, Level } from '../types';

export interface Light {
  /** Cells on a horizontal beam (same row as a lantern). */
  rowBeam: Set<number>;
  /** Cells on a vertical beam (same column as a lantern). */
  colBeam: Set<number>;
  /** Cells touching a lantern. */
  glow: Set<number>;
  /** Other cells in a lantern's garden. */
  garden: Set<number>;
  /** Every cell ruled out by at least one lantern. Lantern cells themselves are not included. */
  lit: Set<number>;
  /** Non-lantern cells that are not lit: the only legal places left. */
  shadow: number[];
}

export function computeLight(level: Level, board: Board): Light {
  const { size } = level;
  const rowBeam = new Set<number>();
  const colBeam = new Set<number>();
  const glow = new Set<number>();
  const garden = new Set<number>();

  // Precompute garden membership once per call.
  const gardenCells: number[][] = Array.from({ length: size }, () => []);
  for (let i = 0; i < size * size; i++) gardenCells[regionOf(level, i)].push(i);

  board.forEach((mark, i) => {
    if (mark !== LANTERN) return;
    const r = rowOf(size, i);
    const c = colOf(size, i);
    for (let k = 0; k < size; k++) {
      if (k !== c) rowBeam.add(toIndex(size, r, k));
      if (k !== r) colBeam.add(toIndex(size, k, c));
    }
    for (const n of neighbours(size, i)) glow.add(n);
    for (const g of gardenCells[regionOf(level, i)]) if (g !== i) garden.add(g);
  });

  const lit = new Set<number>();
  for (const s of [rowBeam, colBeam, glow, garden]) for (const i of s) if (board[i] !== LANTERN) lit.add(i);
  const shadow: number[] = [];
  board.forEach((mark, i) => {
    if (mark !== LANTERN && !lit.has(i)) shadow.push(i);
  });
  return { rowBeam, colBeam, glow, garden, lit, shadow };
}

/** Placing a lantern on a lit cell breaks a rule: the game shows it as a short circuit. */
export function isShortCircuit(level: Level, board: Board, i: number): boolean {
  if (board[i] === LANTERN) return false;
  return computeLight(level, board).lit.has(i);
}

/**
 * Distance between two cells, for staggering animations
 * (beams spread with Manhattan distance, the glow-up ripple with Chebyshev distance).
 */
export function cellDistance(size: number, a: number, b: number, kind: 'manhattan' | 'chebyshev' = 'manhattan'): number {
  const dr = Math.abs(rowOf(size, a) - rowOf(size, b));
  const dc = Math.abs(colOf(size, a) - colOf(size, b));
  return kind === 'manhattan' ? dr + dc : Math.max(dr, dc);
}
