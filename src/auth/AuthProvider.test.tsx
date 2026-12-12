import { act, render, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Text } from 'react-native';

import { getSupabase } from '../lib/supabase';
import { AuthProvider, useAuth } from './AuthProvider';

jest.mock('../lib/supabase', () => ({ getSupabase: jest.fn() }));

const fakeSession = { user: { email: 'me@example.com' } };

function makeClient() {
  const unsubscribe = jest.fn();
  let listener: (event: string, session: unknown) => void = () => {};
  const auth = {
    getSession: jest.fn().mockResolvedValue({ data: { session: null } }),
    onAuthStateChange: jest.fn((callback) => {
      listener = callback;
      return { data: { subscription: { unsubscribe } } };
    }),
    signInWithPassword: jest.fn().mockResolvedValue({ error: null }),
    signUp: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
    signOut: jest.fn().mockResolvedValue({ error: null }),
  };
  return { client: { auth }, auth, unsubscribe, emit: (s: unknown) => listener('EVENT', s) };
}

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;

describe('AuthProvider', () => {
  let fake: ReturnType<typeof makeClient>;

  beforeEach(() => {
    fake = makeClient();
    (getSupabase as jest.Mock).mockReturnValue(fake.client);
  });

  it('starts in the loading state, then reports no session when nobody is signed in', async () => {
    let resolveSession!: (value: unknown) => void;
    fake.auth.getSession.mockReturnValue(new Promise((resolve) => (resolveSession = resolve)));
    const { result } = await renderHook(() => useAuth(), { wrapper });
    expect(result.current.loading).toBe(true);

    await act(async () => resolveSession({ data: { session: null } }));
    expect(result.current.loading).toBe(false);
    expect(result.current.session).toBeNull();
    expect(result.current.configError).toBeNull();
  });

  it('restores a saved session', async () => {
    fake.auth.getSession.mockResolvedValue({ data: { session: fakeSession } });
    const { result } = await renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.session).toBe(fakeSession));
    expect(result.current.loading).toBe(false);
  });

  it('follows sign-in and sign-out events', async () => {
    const { result } = await renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => fake.emit(fakeSession));
    expect(result.current.session).toBe(fakeSession);

    await act(async () => fake.emit(null));
    expect(result.current.session).toBeNull();
  });

  it('stops listening and ignores a late session lookup after it unmounts', async () => {
    let resolveSession!: (value: unknown) => void;
    fake.auth.getSession.mockReturnValue(new Promise((resolve) => (resolveSession = resolve)));

    const { unmount } = await renderHook(() => useAuth(), { wrapper });
    await unmount();
    expect(fake.unsubscribe).toHaveBeenCalledTimes(1);

    await act(async () => resolveSession({ data: { session: fakeSession } }));
  });

  it('carries on as signed out when the saved session cannot be read', async () => {
    fake.auth.getSession.mockRejectedValue(new Error('keychain unavailable'));
    const { result } = await renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.session).toBeNull();
  });

  it('reports a configuration error instead of crashing', async () => {
    (getSupabase as jest.Mock).mockImplementation(() => {
      throw new Error('Supabase is not configured.');
    });
    const { result } = await renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.configError).toBe('Supabase is not configured.');
  });

  it('reports a configuration error that is not an Error object', async () => {
    (getSupabase as jest.Mock).mockImplementation(() => {
      throw 'broken';
    });
    const { result } = await renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.configError).toBe('broken'));
  });

  it('refuses to sign in, sign up or sign out when Supabase is not configured', async () => {
    (getSupabase as jest.Mock).mockImplementation(() => {
      throw new Error('Supabase is not configured.');
    });
    const { result } = await renderHook(() => useAuth(), { wrapper });

    await expect(result.current.signIn('me@example.com', 'password1')).rejects.toThrow(
      'not configured',
    );
    await expect(result.current.signUp('me@example.com', 'password1')).rejects.toThrow(
      'not configured',
    );
    await expect(result.current.signOut()).rejects.toThrow('not configured');
  });

  describe('signIn', () => {
    it('trims the email and returns no error on success', async () => {
      const { result } = await renderHook(() => useAuth(), { wrapper });

      await expect(result.current.signIn(' me@example.com ', 'password1')).resolves.toEqual({
        error: null,
      });
      expect(fake.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'me@example.com',
        password: 'password1',
      });
    });

    it('returns the server error message', async () => {
      fake.auth.signInWithPassword.mockResolvedValue({
        error: { message: 'Invalid login credentials' },
      });
      const { result } = await renderHook(() => useAuth(), { wrapper });

      await expect(result.current.signIn('me@example.com', 'wrong')).resolves.toEqual({
        error: 'Invalid login credentials',
      });
    });
  });

  describe('signUp', () => {
    it('asks for email confirmation when no session comes back', async () => {
      const { result } = await renderHook(() => useAuth(), { wrapper });

      await expect(result.current.signUp('me@example.com', 'password1')).resolves.toEqual({
        error: null,
        needsEmailConfirmation: true,
      });
    });

    it('does not need confirmation when a session comes back', async () => {
      fake.auth.signUp.mockResolvedValue({ data: { session: fakeSession }, error: null });
      const { result } = await renderHook(() => useAuth(), { wrapper });

      await expect(result.current.signUp('me@example.com', 'password1')).resolves.toEqual({
        error: null,
        needsEmailConfirmation: false,
      });
    });

    it('returns the server error message', async () => {
      fake.auth.signUp.mockResolvedValue({
        data: { session: null },
        error: { message: 'Password is too weak' },
      });
      const { result } = await renderHook(() => useAuth(), { wrapper });

      await expect(result.current.signUp('me@example.com', 'password1')).resolves.toEqual({
        error: 'Password is too weak',
        needsEmailConfirmation: false,
      });
    });
  });

  describe('signOut', () => {
    it('signs out', async () => {
      const { result } = await renderHook(() => useAuth(), { wrapper });

      await expect(result.current.signOut()).resolves.toEqual({ error: null });
      expect(fake.auth.signOut).toHaveBeenCalledTimes(1);
    });

    it('returns the server error message', async () => {
      fake.auth.signOut.mockResolvedValue({ error: { message: 'Network request failed' } });
      const { result } = await renderHook(() => useAuth(), { wrapper });

      await expect(result.current.signOut()).resolves.toEqual({ error: 'Network request failed' });
    });
  });
});

describe('useAuth', () => {
  it('refuses to work outside an AuthProvider', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    function Probe() {
      useAuth();
      return <Text>never shown</Text>;
    }

    await expect(render(<Probe />)).rejects.toThrow('useAuth must be used inside');
    spy.mockRestore();
  });
});
