/**
 * Module 5: Level data.
 * Loads the packs written by `npm run generate` and picks the Daily Lantern by date.
 */
import { Level } from '../core/types';
import { decodeLevel, LevelPack } from './format';
import levelsJson from './levels.json';
import dailyJson from './daily.json';

const levels = levelsJson as LevelPack;
const daily = dailyJson as LevelPack;

export const levelCount = (): number => levels.levels.length;

/** Level number n, 1-based. Past the last level it wraps around, so endless play never runs out. */
export function getLevel(n: number): Level {
  const list = levels.levels;
  const i = (((Math.floor(n) - 1) % list.length) + list.length) % list.length;
  return decodeLevel(list[i]);
}

/** Days since 1 Jan 2026 in the player's local time, so everyone gets the same puzzle on the same date. */
export function dayNumber(date: Date): number {
  const start = new Date(2026, 0, 1);
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((local.getTime() - start.getTime()) / 86_400_000);
}

/** The Daily Lantern for a given date (defaults to today). */
export function getDailyLevel(date: Date = new Date()): Level {
  const list = daily.levels;
  const n = dayNumber(date);
  return decodeLevel(list[((n % list.length) + list.length) % list.length]);
}
