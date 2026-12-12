import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

jest.mock('@supabase/supabase-js', () => ({ createClient: jest.fn() }));

const URL_VAR = 'EXPO_PUBLIC_SUPABASE_URL';
const KEY_VAR = 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY';

// The module keeps its client in a variable, so each test loads a fresh copy of it.
function loadModule(): typeof import('./supabase') {
  let loaded!: typeof import('./supabase');
  jest.isolateModules(() => {
    loaded = jest.requireActual('./supabase');
  });
  return loaded;
}

beforeEach(() => {
  jest.clearAllMocks();
  process.env[URL_VAR] = 'https://example.supabase.co';
  process.env[KEY_VAR] = 'sb_publishable_test';
});

afterAll(() => {
  delete process.env[URL_VAR];
  delete process.env[KEY_VAR];
});

describe('readSupabaseConfig', () => {
  it('returns the URL and key from the environment, trimmed', () => {
    process.env[URL_VAR] = '  https://example.supabase.co ';
    expect(loadModule().readSupabaseConfig()).toEqual({
      url: 'https://example.supabase.co',
      publishableKey: 'sb_publishable_test',
    });
  });

  it.each([URL_VAR, KEY_VAR])('explains what to do when %s is missing', (name) => {
    delete process.env[name];
    const { readSupabaseConfig, MISSING_CONFIG_MESSAGE } = loadModule();
    expect(() => readSupabaseConfig()).toThrow(MISSING_CONFIG_MESSAGE);
  });

  it('rejects a URL that cannot be parsed', () => {
    process.env[URL_VAR] = 'not a url';
    expect(() => loadModule().readSupabaseConfig()).toThrow('not a valid URL');
  });

  it('rejects a URL that is not https', () => {
    process.env[URL_VAR] = 'http://example.supabase.co';
    expect(() => loadModule().readSupabaseConfig()).toThrow('must start with https://');
  });
});

describe('getSupabase', () => {
  const auth = { startAutoRefresh: jest.fn(), stopAutoRefresh: jest.fn() };

  beforeEach(() => {
    (createClient as jest.Mock).mockReturnValue({ auth });
  });

  it('creates one client that keeps its session in secure storage', () => {
    const { getSupabase } = loadModule();
    const first = getSupabase();
    const second = getSupabase();

    expect(second).toBe(first);
    expect(createClient).toHaveBeenCalledTimes(1);
    expect(createClient).toHaveBeenCalledWith(
      'https://example.supabase.co',
      'sb_publishable_test',
      {
        auth: expect.objectContaining({
          storage: expect.objectContaining({
            getItem: expect.any(Function),
            setItem: expect.any(Function),
            removeItem: expect.any(Function),
          }),
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        }),
      },
    );
  });

  it('refreshes the token only while the app is in the foreground', () => {
    const listener = jest.spyOn(AppState, 'addEventListener');
    loadModule().getSupabase();

    const onChange = listener.mock.calls[0][1] as (state: string) => void;
    onChange('active');
    expect(auth.startAutoRefresh).toHaveBeenCalledTimes(1);
    onChange('background');
    expect(auth.stopAutoRefresh).toHaveBeenCalledTimes(1);
  });

  it('throws the configuration error instead of creating a client when the env is missing', () => {
    delete process.env[URL_VAR];
    expect(() => loadModule().getSupabase()).toThrow('not configured');
    expect(createClient).not.toHaveBeenCalled();
  });
});
