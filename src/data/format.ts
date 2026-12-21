/**
 * Compact storage format for level packs, shared by the generator (writes) and the app (reads).
 * regions: size*size characters, one base-36 digit per cell, row by row
 * solution: size characters, the base-36 column of the lantern in each row
 */
import { Level } from '../core/types';

export interface StoredLevel {
  id: string;
  size: number;
  regions: string;
  solution: string;
  difficulty: number;
}

export interface LevelPack {
  version: 1;
  levels: StoredLevel[];
}

export function encodeLevel(level: Level): StoredLevel {
  return {
    id: level.id,
    size: level.size,
    regions: level.regions.map((row) => row.map((g) => g.toString(36)).join('')).join(''),
    solution: level.solution.map((c) => c.toString(36)).join(''),
    difficulty: level.difficulty,
  };
}

export function decodeLevel(stored: StoredLevel): Level {
  const { size } = stored;
  const regions = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => parseInt(stored.regions[r * size + c], 36)),
  );
  const solution = [...stored.solution].map((ch) => parseInt(ch, 36));
  return { id: stored.id, size, regions, solution, difficulty: stored.difficulty };
}
