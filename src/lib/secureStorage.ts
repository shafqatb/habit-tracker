import * as SecureStore from 'expo-secure-store';

/**
 * A storage adapter that keeps Supabase's session (access + refresh token) in the phone's
 * secure storage: the iOS Keychain or Android Keystore-backed encrypted preferences.
 *
 * Why not AsyncStorage (what the Supabase quickstart uses)? It stores plain text in an app file.
 * Why chunks? SecureStore recommends values under 2048 bytes, and a Supabase session JSON is
 * bigger than that, so we split it into small pieces.
 *
 * How a value is laid out: the pieces are saved under keys like `<key>.<generation>.<index>`, and
 * one pointer key, `<key>.ptr`, holds "<generation>:<number of pieces>". A save writes a complete
 * new set of pieces first, then flips the pointer, then deletes the old pieces. If the app is
 * killed part-way through, the pointer still names the old, complete set, so the user is never
 * signed out by a half-finished write.
 *
 * The object has the same three methods as the browser's localStorage (getItem, setItem,
 * removeItem), which is the shape supabase-js expects for its `storage` option.
 */

// 512 characters is at most 2048 bytes even if every character took 4 bytes in UTF-8.
const CHUNK_SIZE = 512;

type Pointer = { generation: string; count: number };

const pointerKey = (key: string) => `${key}.ptr`;
const chunkKey = (key: string, generation: string, index: number) =>
  `${key}.${generation}.${index}`;

async function readPointer(key: string): Promise<Pointer | null> {
  const raw = await SecureStore.getItemAsync(pointerKey(key));
  const match = raw === null ? null : /^([0-9a-z]+):(\d+)$/.exec(raw);
  if (!match || Number(match[2]) === 0) return null;
  return { generation: match[1], count: Number(match[2]) };
}

async function deleteChunks(key: string, { generation, count }: Pointer): Promise<void> {
  for (let i = 0; i < count; i++) {
    await SecureStore.deleteItemAsync(chunkKey(key, generation, i));
  }
}

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const pointer = await readPointer(key);
    if (!pointer) return null;

    const parts: string[] = [];
    for (let i = 0; i < pointer.count; i++) {
      const part = await SecureStore.getItemAsync(chunkKey(key, pointer.generation, i));
      // A missing piece means the value is corrupt; treat it as signed out rather than crash.
      if (part === null) return null;
      parts.push(part);
    }
    return parts.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    const previous = await readPointer(key);
    const generation = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

    const chunks: string[] = [];
    for (let i = 0; i < value.length; i += CHUNK_SIZE) {
      chunks.push(value.slice(i, i + CHUNK_SIZE));
    }

    try {
      for (let i = 0; i < chunks.length; i++) {
        await SecureStore.setItemAsync(chunkKey(key, generation, i), chunks[i]);
      }
      await SecureStore.setItemAsync(pointerKey(key), `${generation}:${chunks.length}`);
    } catch (error) {
      // The pointer still names the old value. Tidy up the new pieces and report the failure.
      await deleteChunks(key, { generation, count: chunks.length }).catch(() => {});
      throw error;
    }

    if (previous) await deleteChunks(key, previous);
  },

  async removeItem(key: string): Promise<void> {
    const pointer = await readPointer(key);
    await SecureStore.deleteItemAsync(pointerKey(key));
    if (pointer) await deleteChunks(key, pointer);
  },
};
