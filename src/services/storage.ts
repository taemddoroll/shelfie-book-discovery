import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * AsyncStorage backs everything that is NOT the auth token: favourites and
 * the cached profile. It's the Expo-Go-compatible choice (no custom native
 * build required, unlike MMKV). The auth token itself lives in
 * tokenStorage.ts (expo-secure-store) instead.
 */
export const StorageKeys = {
  favourites: 'favourites',
  // Non-sensitive profile cache only — the token itself lives in SecureStore.
  authUser: 'auth-user',
  libraryNotes: 'library-notes',
  themeMode: 'theme-mode',
  profileOverride: 'profile-override',
} as const;

export async function getItem(key: string): Promise<string | null> {
  return AsyncStorage.getItem(key);
}

export async function setItem(key: string, value: string): Promise<void> {
  await AsyncStorage.setItem(key, value);
}

export async function removeItem(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}
