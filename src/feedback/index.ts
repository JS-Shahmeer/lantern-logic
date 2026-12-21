/**
 * Module 10: sound and haptics for game events.
 * `feedbackFor` (events.ts) is pure and unit-tested; `useGameFeedback` plays it when the game's event changes.
 */
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { GameState } from '../state/game';
import { Settings } from '../state/settings';
import { feedbackFor, HapticKind } from './events';
import { playChime, playEffect } from './sounds';

export { initSounds } from './sounds';
export { feedbackFor } from './events';

function playHaptic(kind: HapticKind): void {
  const run = () => {
    switch (kind) {
      case 'selection':
        return Haptics.selectionAsync();
      case 'light':
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      case 'error':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      case 'success':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };
  run().catch(() => {});
}

/** Plays sound and haptics whenever a new game event happens, following the player's settings. */
export function useGameFeedback(game: GameState, settings: Settings): void {
  const lastId = useRef(game.eventId);
  const lastLevel = useRef(game.level.id);
  useEffect(() => {
    // A newly opened level resets eventId; don't replay anything for it.
    if (game.level.id !== lastLevel.current || game.eventId < lastId.current) {
      lastLevel.current = game.level.id;
      lastId.current = game.eventId;
      return;
    }
    if (game.eventId === lastId.current) return;
    lastId.current = game.eventId;
    const fb = feedbackFor(game);
    if (settings.sound && fb.sound) {
      if (fb.sound.kind === 'chime') playChime(fb.sound.n);
      else playEffect(fb.sound.name);
    }
    if (settings.haptics && fb.haptic) playHaptic(fb.haptic);
  }, [game, settings.sound, settings.haptics]);
}
