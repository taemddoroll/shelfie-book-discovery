import * as Keychain from 'react-native-keychain';

/**
 * Auth tokens must never sit in AsyncStorage/MMKV (plain files on disk) — the
 * assignment brief requires Keychain/Keystore-backed storage, so this is the
 * only place the token touches the filesystem.
 */
const SERVICE = 'com.shelfie.auth';

export async function saveToken(username: string, token: string): Promise<void> {
  await Keychain.setGenericPassword(username, token, {service: SERVICE});
}

export async function getToken(): Promise<{username: string; token: string} | null> {
  const credentials = await Keychain.getGenericPassword({service: SERVICE});
  if (!credentials) {
    return null;
  }
  return {username: credentials.username, token: credentials.password};
}

export async function clearToken(): Promise<void> {
  await Keychain.resetGenericPassword({service: SERVICE});
}
