/**
 * Human-style solver used to rate difficulty.
 *
 * It only uses deductions a person can make, applied easiest first:
 *  - single:      a row, column or garden has one candidate left -> a lantern goes there
 *  - confined:    a garden's candidates all sit in one row (or column) -> clear the rest of that row,
 *                 or a row's candidates all sit in one garden -> clear the rest of that garden
 *  - covered:     every candidate of some row, column or garden would rule out a cell -> clear that cell
 *  - group:       k gardens whose candidates fit inside k rows (or columns) -> clear the rest of those rows
 * Each deduction adds its weight to the score. If the solver gets stuck the level needs guessing,
 * which we treat as unfair: `solved` is false and the score gets a large penalty.
 */
import { colOf, neighbours, rowOf } from '../rules';

export type RuleName = 'single' | 'confined' | 'covered' | 'group';

export interface Rating {
  solved: boolean;
  score: number;
  uses: Record<RuleName, number>;
}

const WEIGHT: Record<RuleName, number> = { single: 1, confined: 2, covered: 4, group: 6 };
const STUCK_PENALTY = 100;

function combinations(items: number[], k: number): number[][] {
  const out: number[][] = [];
  const pick = (start: number, acc: number[]) => {
    if (acc.length === k) {
      out.push(acc.slice());
      return;
    }
    for (let i = start; i < items.length; i++) {
      acc.push(items[i]);
      pick(i + 1, acc);
      acc.pop();
    }
  };
  pick(0, []);
  return out;
}

export function rateDifficulty(regions: number[][]): Rating {
  const size = regions.length;
  const total = size * size;
  const garden = (i: number) => regions[rowOf(size, i)][colOf(size, i)];

  const cand = new Array<boolean>(total).fill(true);
  const placed = new Array<boolean>(total).fill(false);
  const uses: Record<RuleName, number> = { single: 0, confined: 0, covered: 0, group: 0 };
  let score = 0;

  // Units: rows, columns, gardens. Each unit must end up with exactly one lantern.
  const rows: number[][] = Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => r * size + c));
  const cols: number[][] = Array.from({ length: size }, (_, c) => Array.from({ length: size }, (_, r) => r * size + c));
  const gardens: number[][] = Array.from({ length: size }, () => []);
  for (let i = 0; i < total; i++) gardens[garden(i)].push(i);
  const units = [...rows, ...cols, ...gardens];

  const unitDone = (u: number[]) => u.some((i) => placed[i]);
  const candsOf = (u: number[]) => u.filter((i) => cand[i] && !placed[i]);

  // Does a lantern at a rule out cell b?
  const attacks = (a: number, b: number) =>
    a !== b &&
    (rowOf(size, a) === rowOf(size, b) ||
      colOf(size, a) === colOf(size, b) ||
      garden(a) === garden(b) ||
      (Math.abs(rowOf(size, a) - rowOf(size, b)) <= 1 && Math.abs(colOf(size, a) - colOf(size, b)) <= 1));

  const place = (i: number) => {
    placed[i] = true;
    cand[i] = false;
    for (const u of [rows[rowOf(size, i)], cols[colOf(size, i)], gardens[garden(i)]]) for (const j of u) cand[j] = false;
    for (const j of neighbours(size, i)) cand[j] = false;
  };
  const credit = (rule: RuleName) => {
    uses[rule]++;
    score += WEIGHT[rule];
  };

  // Returns true if it changed something.
  const clear = (cells: number[]): boolean => {
    let changed = false;
    for (const i of cells) {
      if (cand[i] && !placed[i]) {
        cand[i] = false;
        changed = true;
      }
    }
    return changed;
  };

  const step = (): boolean | 'broken' => {
    // single
    for (const u of units) {
      if (unitDone(u)) continue;
      const cs = candsOf(u);
      if (cs.length === 0) return 'broken';
      if (cs.length === 1) {
        place(cs[0]);
        credit('single');
        return true;
      }
    }
    // confined
    for (const g of gardens) {
      if (unitDone(g)) continue;
      const cs = candsOf(g);
      const rs = new Set(cs.map((i) => rowOf(size, i)));
      const ks = new Set(cs.map((i) => colOf(size, i)));
      if (rs.size === 1 && clear(rows[[...rs][0]].filter((i) => !g.includes(i)))) return credit('confined'), true;
      if (ks.size === 1 && clear(cols[[...ks][0]].filter((i) => !g.includes(i)))) return credit('confined'), true;
    }
    for (const line of [...rows, ...cols]) {
      if (unitDone(line)) continue;
      const cs = candsOf(line);
      const gs = new Set(cs.map(garden));
      if (gs.size === 1 && clear(gardens[[...gs][0]].filter((i) => !line.includes(i)))) return credit('confined'), true;
    }
    // covered
    for (let i = 0; i < total; i++) {
      if (!cand[i] || placed[i]) continue;
      for (const u of units) {
        if (unitDone(u) || u.includes(i)) continue;
        const cs = candsOf(u);
        if (cs.length && cs.every((a) => attacks(a, i))) {
          cand[i] = false;
          credit('covered');
          return true;
        }
      }
    }
    // group (k = 2, 3): k gardens squeezed into k rows or k columns
    const openGardens = gardens.map((_, g) => g).filter((g) => !unitDone(gardens[g]));
    for (const k of [2, 3]) {
      if (openGardens.length <= k) break;
      for (const combo of combinations(openGardens, k)) {
        const cs = combo.flatMap((g) => candsOf(gardens[g]));
        const inSet = new Set(cs);
        for (const axis of [rowOf, colOf]) {
          const lines = new Set(cs.map((i) => axis(size, i)));
          if (lines.size !== k) continue;
          const lineCells = [...lines].flatMap((l) => (axis === rowOf ? rows[l] : cols[l]));
          if (clear(lineCells.filter((i) => !inSet.has(i) && !combo.includes(garden(i))))) {
            credit('group');
            return true;
          }
        }
      }
    }
    return false;
  };

  for (;;) {
    const r = step();
    if (r === 'broken') return { solved: false, score: score + STUCK_PENALTY, uses };
    if (!r) break;
  }
  const solved = placed.filter(Boolean).length === size;
  return { solved, score: solved ? score : score + STUCK_PENALTY, uses };
}
