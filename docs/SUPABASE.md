# Supabase setup (local)

The app talks to your Supabase project with two values: the project URL and the publishable key. Neither is a secret in the sense that matters (anyone who installs the app can read them), but we keep them out of git anyway so the project can be pointed at different Supabase projects. Row-level security, added in the database PR, is what actually protects each user's data.

## 1. Put the values in a local `.env` file
```bash
cp .env.example .env
open -e .env        # or edit it with any editor
```
Set `EXPO_PUBLIC_SUPABASE_URL` to your project URL (`https://<ref>.supabase.co`) and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the key that starts with `sb_publishable_`. Do not paste them into chat or commit them; `.env` is git-ignored.

Never use the **secret** key (`sb_secret_...`) or the legacy `service_role` key here. Those bypass row-level security and must stay on a server.

Expo reads `.env` when the dev server starts and bakes the values into the bundle, so restart with the cache cleared whenever you change it:
```bash
npm start -- --clear
```
If the values are missing the app shows a "Setup needed" screen instead of crashing.

## 2. Supabase dashboard settings
In the Supabase dashboard for your project:

- **Authentication > Providers > Email**: make sure Email is enabled. Leave "Confirm email" **on** for real users. While you are only testing on your own devices you can switch it off so sign-up logs you straight in; turn it back on before the Play closed test.
- **Authentication > Sign In / Providers** (password requirements): set the minimum password length to **8** or more, to match the app's check.
- **Authentication > URL Configuration**: with "Confirm email" on, the link in the confirmation email opens the **Site URL** in a browser, not the app. For now this only confirms the address, and then you sign in inside the app. A proper deep link back into the app comes later, before release.
- The built-in email sender is limited to a few emails per hour, which is enough for testing. Production use needs your own SMTP provider.

## 3. Try it
1. `npm start`, press `i` for the iOS Simulator.
2. Tap "New here? Create an account", enter an email and a password of 8+ characters.
3. If confirmation is on, open the email, tap the link, then sign in in the app. You should see "Signed in as <your email>".
4. Close and reopen the app: you should still be signed in. Tap "Sign out" to return to the sign-in screen.
5. In the dashboard, **Authentication > Users** should list your account.

## How the session is stored
supabase-js keeps the sign-in session (access and refresh tokens) in `src/lib/secureStorage.ts`, which writes it to the iOS Keychain or Android Keystore-backed storage through `expo-secure-store`, not to a plain file.
