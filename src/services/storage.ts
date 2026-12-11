import {MMKV} from 'react-native-mmkv';

/**
 * MMKV backs everything that is NOT the auth token: favourites, since it is
 * synchronous (no loading flicker on app start) and fast for a small local
 * dataset. The auth token lives in tokenStorage.ts (Keychain) instead.
 */
export const storage = new MMKV({id: 'shelfie-storage'});

export const StorageKeys = {
  favourites: 'favourites',
  // Non-sensitive profile cache only — the token itself lives in Keychain.
  authUser: 'auth-user',
} as const;
