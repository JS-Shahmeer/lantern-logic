/**
 * Module 10: sound effects.
 * One preloaded player per sound, created once and reused, so a tap plays instantly.
 * Sounds mix with the player's own music and respect the in-game Sound setting.
 */
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import type { EffectName } from './events';

const CHIMES = [
  require('../../assets/sounds/chime-0.wav'),
  require('../../assets/sounds/chime-1.wav'),
  require('../../assets/sounds/chime-2.wav'),
  require('../../assets/sounds/chime-3.wav'),
  require('../../assets/sounds/chime-4.wav'),
  require('../../assets/sounds/chime-5.wav'),
  require('../../assets/sounds/chime-6.wav'),
  require('../../assets/sounds/chime-7.wav'),
  require('../../assets/sounds/chime-8.wav'),
  require('../../assets/sounds/chime-9.wav'),
];

const EFFECTS: Record<EffectName, number> = {
  mark: require('../../assets/sounds/mark.wav'),
  fizzle: require('../../assets/sounds/fizzle.wav'),
  hint: require('../../assets/sounds/hint.wav'),
  win: require('../../assets/sounds/win.wav'),
};


let chimePlayers: AudioPlayer[] = [];
let effectPlayers: Partial<Record<EffectName, AudioPlayer>> = {};
let ready = false;

/** Call once at app start. Safe to call again. */
export function initSounds(): void {
  if (ready) return;
  ready = true;
  setAudioModeAsync({ interruptionMode: 'mixWithOthers', playsInSilentMode: false }).catch(() => {});
  try {
    chimePlayers = CHIMES.map((src) => createAudioPlayer(src));
    effectPlayers = Object.fromEntries(
      (Object.keys(EFFECTS) as EffectName[]).map((k) => [k, createAudioPlayer(EFFECTS[k])]),
    ) as Record<EffectName, AudioPlayer>;
  } catch {
    // Audio is optional: the game works silently if a player can't be created.
  }
}

function playFrom(player: AudioPlayer | undefined, volume = 1): void {
  if (!player) return;
  try {
    player.volume = volume;
    player.seekTo(0).catch(() => {});
    player.play();
  } catch {
    // Ignore playback errors.
  }
}

/** Chime for the nth lantern on the board (0-based): the pitch rises as the board fills. */
export function playChime(n: number): void {
  playFrom(chimePlayers[Math.max(0, Math.min(n, chimePlayers.length - 1))], 0.8);
}

export function playEffect(name: EffectName): void {
  playFrom(effectPlayers[name], name === 'mark' ? 0.5 : 0.9);
}

/** Frees every player (not needed in normal use; the players live as long as the app). */
export function releaseSounds(): void {
  [...chimePlayers, ...Object.values(effectPlayers)].forEach((p) => p?.remove());
  chimePlayers = [];
  effectPlayers = {};
  ready = false;
}
