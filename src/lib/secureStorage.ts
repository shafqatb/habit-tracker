import * as SecureStore from 'expo-secure-store';

/**
 * A storage adapter that keeps Supabase's session (access + refresh token) in the phone's
 * secure storage: the iOS Keychain or Android Keystore-backed encrypted preferences.
 *
 * Why not AsyncStorage (what the Supabase quickstart uses)? It stores plain text in an app file.
 * Why chunks? SecureStore recommends values under 2048 bytes, and a Supabase session JSON is
 * bigger than that, so we split it into small pieces and remember how many there are.
 *
 * The object has the same three methods as the browser's localStorage (getItem, setItem,
 * removeItem), which is the shape supabase-js expects for its `storage` option.
 */

// 512 characters is at most 2048 bytes even if every character took 4 bytes in UTF-8.
const CHUNK_SIZE = 512;

const countKey = (key: string) => `${key}.count`;
const chunkKey = (key: string, index: number) => `${key}.${index}`;

async function readCount(key: string): Promise<number> {
  const raw = await SecureStore.getItemAsync(countKey(key));
  const count = raw === null ? 0 : Number.parseInt(raw, 10);
  return Number.isInteger(count) && count > 0 ? count : 0;
}

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const count = await readCount(key);
    if (count === 0) return null;

    const parts: string[] = [];
    for (let i = 0; i < count; i++) {
      const part = await SecureStore.getItemAsync(chunkKey(key, i));
      // A missing piece means the value is corrupt; treat it as signed out rather than crash.
      if (part === null) return null;
      parts.push(part);
    }
    return parts.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    // Remove the previous value first so a shorter new value leaves no stale chunks behind.
    await secureStorage.removeItem(key);

    const chunks: string[] = [];
    for (let i = 0; i < value.length; i += CHUNK_SIZE) {
      chunks.push(value.slice(i, i + CHUNK_SIZE));
    }
    for (let i = 0; i < chunks.length; i++) {
      await SecureStore.setItemAsync(chunkKey(key, i), chunks[i]);
    }
    // Written last, so a half-finished write is never mistaken for a complete value.
    await SecureStore.setItemAsync(countKey(key), String(chunks.length));
  },

  async removeItem(key: string): Promise<void> {
    const count = await readCount(key);
    await SecureStore.deleteItemAsync(countKey(key));
    for (let i = 0; i < count; i++) {
      await SecureStore.deleteItemAsync(chunkKey(key, i));
    }
  },
};
