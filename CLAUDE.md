# Habit Tracker: project context for Claude

## What we're building
A personal habit and goal tracker for iOS and Android, built MVP first, with data synced across a user's devices. The goal is to ship it to the Google Play Store and the Apple App Store. See [docs/ROADMAP.md](docs/ROADMAP.md) for the plan.

## MVP scope
- Email sign-up and sign-in with a password (magic link is post-MVP: it needs deep-link setup)
- Create, edit, archive and delete habits (name, daily or chosen weekdays, colour)
- Daily check-in: tick a habit done for today, untick it
- Current streak and best streak per habit
- Sync across devices through the user's account
- One local reminder per habit at a chosen time
- Delete my account (both stores require it)

Not in the MVP: goals with targets, charts and history views, widgets, Apple Health / Google Fit, social features, Google or Apple sign-in, magic-link sign-in, full offline-first editing, and a to-do list (a post-MVP idea).

## Stack
- App: Expo (React Native + TypeScript)
- Accounts and data: Supabase (Auth + Postgres), with row-level security (RLS) so each user only sees their own data
- Tests: Jest + React Native Testing Library
- CI: GitHub Actions (lint, type check, tests on every PR)
- Store builds and submission: EAS Build and EAS Submit
- Everything above has a free tier that covers the MVP. The only costs are the store accounts (Google Play US$25 once and Apple US$99 a year, as last checked: confirm on the sign-up pages).

## Commands
- `npm install`: install dependencies.
- `npm start`: start the Expo dev server (press `i` for the iOS Simulator, or scan the QR code with Expo Go).
- `npm run check`: lint, format check, type check and tests with coverage. Run before every PR.
- `npm run lint`, `npm run format` (rewrites files), `npm run typecheck`, `npm test`, `npm run test:coverage`.
- Supabase settings: copy `.env.example` to `.env` and fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; restart with `npm start -- --clear` after changing it. See [docs/SUPABASE.md](docs/SUPABASE.md). Never put a secret or service-role key in an `EXPO_PUBLIC_` variable.
- Add Expo-aware libraries with `npx expo install <package>` so versions match the Expo SDK. In Claude's cloud sandbox that command can't reach `api.expo.dev`; use `npm install <package>@<version from node_modules/expo/bundledNativeModules.json>` instead.

## About Shafqat (who you're working with)
- Experienced programmer (Java, Spring Boot expert, JavaScript, scripting, jQuery, Bootstrap), but new to TypeScript, React and mobile app development. Don't explain general programming basics. Do explain TypeScript types, React concepts (components, hooks, state) and how they differ from jQuery-style code, and map backend ideas to Spring Boot equivalents where it helps (controllers, services, filters, dependency injection), plus mobile-specific topics (Expo, native builds, permissions, app stores). Say what each new file and command does.
- About 4 hours a week, on weekends. Keep each PR small enough to review and merge in one sitting.
- Has a Mac (iOS Simulator for testing) and an Android phone for Expo Go. No iPhone: iOS is tested in the Simulator, so don't plan iPhone-only checks.
- Prefers the command line (Terminal, `gh`, Claude Code CLI) over VS Code.
- Wants to learn: Claude Code skills, finding and fixing security issues, one PR per feature or fix, CI/CD, and code reviews.
- Shafqat merges PRs themselves after reading the review. Never merge for them.

## Working rules
- One pull request per feature or fix. Keep PRs focused; unrelated changes go in a separate PR.
- Work on a branch, never directly on `main`.
- Before opening a PR, run `npm run check` (lint, Prettier, type check, tests with coverage) and fix failures.
- Every PR must keep test coverage at 95% or higher (statements, branches, functions and lines). Jest enforces this through `coverageThreshold` in `package.json`; the CI workflow (`.github/workflows/ci.yml`) runs the same checks on every PR, so a drop below 95% fails the `check` job.
- Every PR gets a `/code-review` and a `/security-review` before Shafqat merges it; summarize the findings in the PR description. Use the debug and deploy-checklist skills when they fit.
- Write tests first for logic with edge cases (streaks, time zones).
- Code lives in `src/` (`auth/`, `lib/`, `screens/`) with tests next to it as `*.test.ts(x)`; `App.tsx` is the root.
- Never commit secrets. Supabase URL and keys live in a git-ignored env file and in GitHub secrets. Ask Shafqat to paste values locally; never put them in chat or git.
- Security by default: row-level security on every table, no service-role key in the app, validate input.
- Briefly explain what you changed and why in each PR description, with the skill or concept it teaches.
- Tell Shafqat about anything that needs their own account, ID or payment (store sign-ups, final submit buttons); don't try to do it for them.
