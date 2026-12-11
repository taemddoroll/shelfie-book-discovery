import * as SecureStore from 'expo-secure-store';

/**
 * Auth tokens must never sit in AsyncStorage (a plain file on disk) — the
 * assignment brief requires Keychain/Keystore-backed storage. expo-secure-store
 * is Expo's wrapper around iOS Keychain / Android Keystore, so this is the
 * only place the token touches the filesystem.
 */
const USERNAME_KEY = 'shelfie-auth-username';
const TOKEN_KEY = 'shelfie-auth-token';

export async function saveToken(username: string, token: string): Promise<void> {
  await SecureStore.setItemAsync(USERNAME_KEY, username);
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getToken(): Promise<{username: string; token: string} | null> {
  const [username, token] = await Promise.all([
    SecureStore.getItemAsync(USERNAME_KEY),
    SecureStore.getItemAsync(TOKEN_KEY),
  ]);
  if (!username || !token) {
    return null;
  }
  return {username, token};
}

export async function clearToken(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(USERNAME_KEY),
    SecureStore.deleteItemAsync(TOKEN_KEY),
  ]);
}
