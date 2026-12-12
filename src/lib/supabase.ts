// Makes `URL` and `URLSearchParams` behave like in a browser; supabase-js needs them on React Native.
import 'react-native-url-polyfill/auto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { secureStorage } from './secureStorage';

export const MISSING_CONFIG_MESSAGE =
  'Supabase is not configured. Copy .env.example to .env, fill in the values, then restart with `npm start -- --clear`.';

/**
 * Reads the Supabase project URL and publishable key from the environment.
 *
 * Expo replaces `process.env.EXPO_PUBLIC_*` with the real value when it bundles the app, which is
 * why each variable is written out in full instead of looked up by a computed name. Anything
 * named EXPO_PUBLIC_ ends up inside the shipped app, so only public values belong there. The
 * publishable key is designed for that: row-level security in the database is what protects data.
 * Never put a Supabase service-role / secret key in an EXPO_PUBLIC_ variable.
 */
export function readSupabaseConfig(): { url: string; publishableKey: string } {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey) throw new Error(MISSING_CONFIG_MESSAGE);

  let protocol: string;
  try {
    protocol = new URL(url).protocol;
  } catch {
    throw new Error('EXPO_PUBLIC_SUPABASE_URL is not a valid URL.');
  }
  if (protocol !== 'https:') throw new Error('EXPO_PUBLIC_SUPABASE_URL must start with https://');

  return { url, publishableKey };
}

let client: SupabaseClient | undefined;

/** The single Supabase client for the whole app, created the first time it is needed. */
export function getSupabase(): SupabaseClient {
  if (client) return client;

  const { url, publishableKey } = readSupabaseConfig();
  const created = createClient(url, publishableKey, {
    auth: {
      storage: secureStorage,
      autoRefreshToken: true,
      persistSession: true,
      // There is no browser address bar in a native app to read a sign-in token from.
      detectSessionInUrl: false,
    },
  });

  // Refresh the session token only while the app is in the foreground.
  AppState.addEventListener('change', (state) => {
    if (state === 'active') created.auth.startAutoRefresh();
    else created.auth.stopAutoRefresh();
  });

  client = created;
  return created;
}
