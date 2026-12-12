import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { getSupabase } from '../lib/supabase';

/** What sign-in / sign-up / sign-out report back: an error message, or null on success. */
export type AuthResult = { error: string | null };
export type SignUpResult = AuthResult & { needsEmailConfirmation: boolean };

type AuthContextValue = {
  /** The signed-in session, or null when signed out. */
  session: Session | null;
  /** True until we know whether a saved session exists. */
  loading: boolean;
  /** Set when the app's Supabase settings are missing or invalid. */
  configError: string | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<SignUpResult>;
  signOut: () => Promise<AuthResult>;
};

// A React "context" is a value any component below the provider can read without passing it down
// through every level as props. Think of it as a small, typed global that React keeps in sync.
const AuthContext = createContext<AuthContextValue | null>(null);

// Creates the Supabase client once, or captures why it couldn't be created (missing .env values).
type Setup = { client: SupabaseClient; configError: null } | { client: null; configError: string };

function setUpSupabase(): Setup {
  try {
    return { client: getSupabase(), configError: null };
  } catch (error) {
    return { client: null, configError: error instanceof Error ? error.message : String(error) };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Passing a function to useState runs it only on the first render.
  const [setup] = useState(setUpSupabase);
  const { client, configError } = setup;
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(client !== null);

  // useEffect runs after the component first appears on screen. The function it returns is the
  // cleanup, which React calls when the component goes away.
  useEffect(() => {
    if (!client) return;

    let cancelled = false;
    client.auth
      .getSession()
      .then(({ data }) => data.session)
      // If the saved session can't be read (for example the Keychain is unavailable), carry on
      // as signed out so the user can still sign in instead of staring at a spinner.
      .catch(() => null)
      .then((saved) => {
        if (cancelled) return;
        setSession(saved);
        setLoading(false);
      });

    // Called whenever the user signs in or out, and when the token is refreshed.
    const { data } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [client]);

  // The screens that call these only render when the client exists; this guards against misuse.
  const requireClient = useCallback(() => {
    if (setup.client === null) throw new Error(setup.configError);
    return setup.client;
  }, [setup]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const { error } = await requireClient().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      return { error: error?.message ?? null };
    },
    [requireClient],
  );

  const signUp = useCallback(
    async (email: string, password: string): Promise<SignUpResult> => {
      const { data, error } = await requireClient().auth.signUp({ email: email.trim(), password });
      // With "Confirm email" turned on in Supabase there is no session until the link is clicked.
      return { error: error?.message ?? null, needsEmailConfirmation: !error && !data.session };
    },
    [requireClient],
  );

  const signOut = useCallback(async (): Promise<AuthResult> => {
    const { error } = await requireClient().auth.signOut();
    return { error: error?.message ?? null };
  }, [requireClient]);

  const value = useMemo(
    () => ({ session, loading, configError, signIn, signUp, signOut }),
    [session, loading, configError, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** A "hook": a function component calls it to read the auth state and re-render when it changes. */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>.');
  return value;
}
