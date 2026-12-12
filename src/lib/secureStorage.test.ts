import * as SecureStore from 'expo-secure-store';

import { secureStorage } from './secureStorage';

// An in-memory stand-in for the phone's secure storage.
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    __store: store,
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
  };
});

const store = (SecureStore as unknown as { __store: Map<string, string> }).__store;

beforeEach(() => {
  store.clear();
  jest.clearAllMocks();
});

describe('secureStorage', () => {
  it('returns null for a key that was never saved', async () => {
    expect(await secureStorage.getItem('session')).toBeNull();
  });

  it('round-trips a short value', async () => {
    await secureStorage.setItem('session', 'hello');
    expect(await secureStorage.getItem('session')).toBe('hello');
  });

  it('round-trips a long value by splitting it into small chunks', async () => {
    const value = 'x'.repeat(1300) + '€'.repeat(10);
    await secureStorage.setItem('session', value);

    expect(await secureStorage.getItem('session')).toBe(value);
    for (const stored of store.values()) {
      expect(stored.length).toBeLessThanOrEqual(512);
    }
  });

  it('stores an empty string as no chunks and reads it back as null', async () => {
    await secureStorage.setItem('session', '');
    expect(await secureStorage.getItem('session')).toBeNull();
  });

  it('leaves no stale chunks when a shorter value replaces a longer one', async () => {
    await secureStorage.setItem('session', 'y'.repeat(1500));
    await secureStorage.setItem('session', 'short');

    expect(await secureStorage.getItem('session')).toBe('short');
    expect([...store.keys()].sort()).toEqual(['session.0', 'session.count']);
  });

  it('removes every chunk and the count', async () => {
    await secureStorage.setItem('session', 'z'.repeat(1500));
    await secureStorage.removeItem('session');

    expect(store.size).toBe(0);
    expect(await secureStorage.getItem('session')).toBeNull();
  });

  it('treats a missing chunk as no value instead of throwing', async () => {
    await secureStorage.setItem('session', 'w'.repeat(1500));
    store.delete('session.1');

    expect(await secureStorage.getItem('session')).toBeNull();
  });

  it('treats an unreadable count as no value', async () => {
    store.set('session.count', 'not-a-number');
    expect(await secureStorage.getItem('session')).toBeNull();
  });
});
