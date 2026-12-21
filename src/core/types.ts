/**
 * Shared types for the Lantern Logic core.
 *
 * Everything under src/core is plain TypeScript with no React or Expo imports,
 * so it runs in the app, in Node (tests, level generator) and in the HTML5 playable ad.
 */

/** What a player has put in a cell. */
export const EMPTY = 0;
export const CROSS = 1;
export const LANTERN = 2;
export type Mark = typeof EMPTY | typeof CROSS | typeof LANTERN;

/**
 * A board is a flat array of marks, row by row.
 * Cell index i = row * size + col.
 */
export type Board = Mark[];

/**
 * A puzzle. `regions[row][col]` is the garden (0..size-1) that cell belongs to.
 * `solution[row]` is the column of the lantern in that row.
 */
export interface Level {
  id: string;
  size: number;
  regions: number[][];
  solution: number[];
  /** Higher is harder. See solver/rate.ts for how it is scored. */
  difficulty: number;
}
