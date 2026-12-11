/** In-memory stand-in for MMKV so unit tests don't need the native module. */
export class MMKV {
  private store = new Map<string, string>();

  set(key: string, value: string) {
    this.store.set(key, value);
  }

  getString(key: string): string | undefined {
    return this.store.get(key);
  }

  delete(key: string) {
    this.store.delete(key);
  }
}
