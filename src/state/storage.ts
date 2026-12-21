/**
 * On-device key-value storage for saved progress, backed by expo-sqlite's kv-store.
 * It works in Expo Go and has a synchronous API, so progress is ready on the first frame.
 */
import Storage from 'expo-sqlite/kv-store';
import { KeyValueStore } from './progress';

export const deviceStorage: KeyValueStore = {
  getItem: (key) => Storage.getItemSync(key),
  setItem: (key, value) => Storage.setItemSync(key, value),
};
