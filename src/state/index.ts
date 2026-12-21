import { deviceStorage } from './storage';
import { createGameStore } from './store';

/** The app's single game store, with progress saved on the device. */
export const useGame = createGameStore(deviceStorage);
