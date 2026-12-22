/**
 * Module 6: Game state (pure logic).
 * Every action takes a GameState and returns a new one, so this file is unit-tested in Node
 * and the Zustand store (store.ts) only wires it to the UI and saved progress.
 */
import { isShortCircuit } from '../core/lighting';
import { createBoard, isSolved, nextMark, setMark } from '../core/rules';
import { nextHint } from '../core/solver';
import { Board, CROSS, EMPTY, LANTERN, Level } from '../core/types';

export const MAX_HEARTS = 3;
const MAX_HISTORY = 200;

export type Mode = 'levels' | 'daily' | 'tutorial';
export type GameStatus = 'playing' | 'won' | 'out-of-hearts';

/** The last thing that happened, so the board knows which animation or sound to play. */
export type GameEvent =
  | { type: 'started' }
  | { type: 'marked'; index: number }
  | { type: 'placed'; index: number }
  | { type: 'short-circuit'; index: number }
  | { type: 'won'; index: number }
  | { type: 'hint'; kind: 'place' | 'remove'; index: number }
  | { type: 'undo' }
  | { type: 'refilled' };

export interface GameState {
  mode: Mode;
  /** Level number for 'levels', day number for 'daily', tutorial number for 'tutorial'. */
  levelNumber: number;
  level: Level;
  board: Board;
  history: Board[];
  hearts: number;
  status: GameStatus;
  hintsUsed: number;
  startedAt: number;
  finishedAt: number | null;
  event: GameEvent;
  /** Goes up on every event, so the UI can react even when the same event repeats. */
  eventId: number;
}

export function newGame(level: Level, mode: Mode, levelNumber: number, now: number): GameState {
  return {
    mode,
    levelNumber,
    level,
    board: createBoard(level.size),
    history: [],
    hearts: MAX_HEARTS,
    status: 'playing',
    hintsUsed: 0,
    startedAt: now,
    finishedAt: null,
    event: { type: 'started' },
    eventId: 0,
  };
}

const withEvent = (s: GameState, event: GameEvent, patch: Partial<GameState>): GameState => ({
  ...s,
  ...patch,
  event,
  eventId: s.eventId + 1,
});

const pushHistory = (s: GameState): Board[] => [...s.history, s.board].slice(-MAX_HISTORY);

/** Placing a lantern: checks for a short circuit and for a win. */
function placeLantern(s: GameState, i: number, now: number, eventType: 'placed' | 'hint'): GameState {
  const board = setMark(s.board, i, LANTERN);
  const history = pushHistory(s);
  if (isSolved(s.level, board)) {
    return withEvent(s, { type: 'won', index: i }, { board, history, status: 'won', finishedAt: now });
  }
  const event: GameEvent = eventType === 'hint' ? { type: 'hint', kind: 'place', index: i } : { type: 'placed', index: i };
  return withEvent(s, event, { board, history });
}

/** A tap cycles empty -> cross -> lantern -> empty. A lantern on a lit cell short-circuits and costs a heart. */
export function tap(s: GameState, i: number, now: number): GameState {
  if (s.status !== 'playing') return s;
  const next = nextMark(s.board[i]);
  if (next === LANTERN) {
    if (isShortCircuit(s.level, s.board, i)) {
      // Tutorials demonstrate a short circuit on purpose, so they never cost a heart.
      const hearts = s.mode === 'tutorial' ? s.hearts : s.hearts - 1;
      return withEvent(s, { type: 'short-circuit', index: i }, {
        hearts,
        status: hearts <= 0 ? 'out-of-hearts' : 'playing',
      });
    }
    return placeLantern(s, i, now, 'placed');
  }
  return withEvent(s, { type: 'marked', index: i }, { board: setMark(s.board, i, next), history: pushHistory(s) });
}

/** Start of a drag: saves one undo step for the whole drag and crosses the first cell. */
export function beginDrag(s: GameState, i: number): GameState {
  if (s.status !== 'playing') return s;
  const board = s.board[i] === EMPTY ? setMark(s.board, i, CROSS) : s.board;
  return withEvent(s, { type: 'marked', index: i }, { board, history: pushHistory(s) });
}

/** During a drag: crosses empty cells only. Adds no undo step. */
export function dragOver(s: GameState, i: number): GameState {
  if (s.status !== 'playing' || s.board[i] !== EMPTY) return s;
  return withEvent(s, { type: 'marked', index: i }, { board: setMark(s.board, i, CROSS) });
}

export function undo(s: GameState): GameState {
  if (s.status === 'won' || !s.history.length) return s;
  return withEvent(s, { type: 'undo' }, { board: s.history[s.history.length - 1], history: s.history.slice(0, -1) });
}

/** Hint: removes a misplaced lantern first, otherwise places the next correct one. */
export function hint(s: GameState, now: number): GameState {
  if (s.status !== 'playing') return s;
  const h = nextHint(s.level, s.board);
  if (!h) return s;
  if (h.kind === 'remove') {
    return withEvent(s, { type: 'hint', kind: 'remove', index: h.index }, {
      board: setMark(s.board, h.index, EMPTY),
      history: pushHistory(s),
      hintsUsed: s.hintsUsed + 1,
    });
  }
  // Clear any cross on the hinted cell, then place.
  const cleared = { ...s, board: setMark(s.board, h.index, EMPTY), hintsUsed: s.hintsUsed + 1 };
  return placeLantern(cleared, h.index, now, 'hint');
}

/** Out of hearts: in the release build this follows a rewarded ad. */
export function refillHearts(s: GameState): GameState {
  if (s.status === 'won') return s;
  return withEvent(s, { type: 'refilled' }, { hearts: MAX_HEARTS, status: 'playing' });
}

export const lanternCount = (s: GameState): number => s.board.filter((m) => m === LANTERN).length;

export const elapsedMs = (s: GameState, now: number): number => (s.finishedAt ?? now) - s.startedAt;

export function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
