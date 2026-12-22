/**
 * The two guided tutorial levels. Each is a small hand-picked puzzle and a script of steps.
 * A step says what the coach bubble shows, which cells glow, which cells can be touched,
 * and when the step is done. Pure logic: unit-tested in Node.
 */
import { toIndex } from '../core/rules';
import { CROSS, LANTERN, Level } from '../core/types';
import { GameState } from '../state/game';

export type StepKind =
  | 'info' // read and press Next; the board is locked
  | 'tap' // tap one cell once (puts an ×)
  | 'place' // put a lantern on one cell (tap until it is lit)
  | 'cross' // mark every target cell with ×
  | 'short' // try a lantern on a lit cell to see a short circuit
  | 'free'; // finish the board without help

export interface TutorialStep {
  kind: StepKind;
  text: string;
  /** Cells that glow and can be touched. Empty for info and free steps. */
  cells: number[];
}

export interface Tutorial {
  number: number;
  title: string;
  level: Level;
  steps: TutorialStep[];
  /** Shown on the card when the tutorial is finished. */
  doneText: string;
}

/** Builds a level from rows of garden letters (a, b, c, ...) and the lantern column of each row. */
function levelFrom(id: string, rows: string[], solution: number[]): Level {
  return {
    id,
    size: rows.length,
    regions: rows.map((row) => [...row].map((ch) => ch.charCodeAt(0) - 97)),
    solution,
    difficulty: 0,
  };
}

const T1 = levelFrom('T1', ['cabb', 'ccbb', 'ccbb', 'dddd'], [1, 3, 0, 2]);
const T2 = levelFrom('T2', ['bbbba', 'bbccc', 'dcccc', 'deccc', 'eeecc'], [4, 1, 3, 0, 2]);

const at1 = (r: number, c: number) => toIndex(4, r, c);
const at2 = (r: number, c: number) => toIndex(5, r, c);

export const tutorials: Tutorial[] = [
  {
    number: 1,
    title: 'Tutorial 1 of 2',
    level: T1,
    doneText: 'You lit the whole board! Next: one more rule.',
    steps: [
      { kind: 'info', cells: [], text: 'Welcome! Your job is to light up the night by placing lanterns.' },
      { kind: 'info', cells: [], text: 'The rule: every row, every column and every coloured garden needs exactly 1 lantern.' },
      { kind: 'tap', cells: [at1(0, 1)], text: 'This garden is just 1 square, so its lantern must go here. Tap it!' },
      { kind: 'place', cells: [at1(0, 1)], text: 'That × means "no lantern here". Tap the same square again to light a lantern.' },
      {
        kind: 'info',
        cells: [],
        text: 'See the glow? A lantern lights up its row, its column, its garden and the squares around it. Lit squares can\'t hold a lantern.',
      },
      { kind: 'place', cells: [at1(2, 0)], text: 'This garden has only 1 dark square left. Tap it twice to place a lantern.' },
      { kind: 'place', cells: [at1(1, 3)], text: 'Same trick! Only 1 dark square is left in this garden.' },
      { kind: 'free', cells: [], text: 'Last one! Find the only dark square left and light it up yourself.' },
    ],
  },
  {
    number: 2,
    title: 'Tutorial 2 of 2',
    level: T2,
    doneText: 'Tutorial complete! Tip: slide your finger across squares to mark lots of × at once.',
    steps: [
      { kind: 'info', cells: [], text: 'One more rule: lanterns can\'t touch each other, not even at the corners.' },
      { kind: 'place', cells: [at2(0, 4)], text: 'You know this one: a garden of just 1 square. Place its lantern.' },
      { kind: 'short', cells: [at2(1, 3)], text: 'Now try a lantern on this glowing square, right next to it. Tap it twice.' },
      { kind: 'info', cells: [], text: 'Fizz! That\'s a short circuit. In real levels it costs a heart, so only play on dark squares.' },
      {
        kind: 'cross',
        cells: [at2(1, 0), at2(4, 0)],
        text: 'This small garden sits entirely in the first column, so that column\'s lantern is inside it. Tap these 2 squares once to mark them ×.',
      },
      { kind: 'place', cells: [at2(1, 1)], text: 'Now this garden has only 1 square left. Light it!' },
      { kind: 'place', cells: [at2(3, 0)], text: 'The small garden has 1 dark square left now.' },
      { kind: 'place', cells: [at2(4, 2)], text: 'And this garden has just 1 dark square too.' },
      { kind: 'free', cells: [], text: 'Final lantern! Find the last dark square and finish the board.' },
    ],
  },
];

export const TUTORIAL_COUNT = tutorials.length;

export function getTutorial(n: number): Tutorial {
  return tutorials[Math.min(Math.max(1, Math.floor(n)), TUTORIAL_COUNT) - 1];
}

/** Can the player touch cell i during this step? */
export function stepAllows(step: TutorialStep, i: number): boolean {
  if (step.kind === 'info') return false;
  if (step.kind === 'free') return true;
  return step.cells.includes(i);
}

/** Is the step finished, given the game after the player's latest action? */
export function stepDone(step: TutorialStep, game: GameState): boolean {
  switch (step.kind) {
    case 'info':
      return false; // finished by the Next button
    case 'tap':
      return game.board[step.cells[0]] === CROSS;
    case 'place':
      return game.board[step.cells[0]] === LANTERN;
    case 'cross':
      return step.cells.every((i) => game.board[i] === CROSS);
    case 'short':
      return game.event.type === 'short-circuit' && game.event.index === step.cells[0];
    case 'free':
      return game.status === 'won';
  }
}
