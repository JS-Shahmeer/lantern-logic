/** Module 10: which sound and haptic go with each game event. Pure, so it runs in Node tests. */
import { GameState, lanternCount } from '../state/game';

export type EffectName = 'mark' | 'fizzle' | 'hint' | 'win';

export type HapticKind = 'selection' | 'light' | 'error' | 'success';

export interface Feedback {
  sound: { kind: 'chime'; n: number } | { kind: 'effect'; name: EffectName } | null;
  haptic: HapticKind | null;
}

/** What to play for the game's latest event. */
export function feedbackFor(game: GameState): Feedback {
  const e = game.event;
  switch (e.type) {
    case 'marked':
      return { sound: { kind: 'effect', name: 'mark' }, haptic: 'selection' };
    case 'placed':
      return { sound: { kind: 'chime', n: lanternCount(game) - 1 }, haptic: 'light' };
    case 'short-circuit':
      return { sound: { kind: 'effect', name: 'fizzle' }, haptic: 'error' };
    case 'hint':
      return { sound: { kind: 'effect', name: 'hint' }, haptic: 'light' };
    case 'won':
      return { sound: { kind: 'effect', name: 'win' }, haptic: 'success' };
    case 'undo':
      return { sound: { kind: 'effect', name: 'mark' }, haptic: 'selection' };
    default:
      return { sound: null, haptic: null };
  }
}

