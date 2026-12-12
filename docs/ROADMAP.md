# Habit tracker MVP roadmap

You are an experienced programmer (Java, Spring Boot, JavaScript) who is new to TypeScript and mobile app development, so the plan skips programming basics and spends the time on those two. The MVP is built in 4 weekends of 2 to 3 pull requests each, then 2 to 3 weeks of store testing. The app can be live in both stores about 6 to 7 weeks after starting. A PR that doesn't fit moves to the next weekend and pushes go-live back by about a week.

**Status (12 Dec 2026):** weekend 1 is done. Project setup, CI and sign-in are merged, and sign-in works in the iOS Simulator.

## Build and release plan

| When | PR | Steps | Skill you learn |
| --- | --- | --- | --- |
| Weekend 1: foundation (done) | 1. Project setup (done) | Expo app with TypeScript; ESLint and Prettier; Jest with a starter test and a 95% coverage gate; refine CLAUDE.md; run it in the iOS Simulator | Git branches, commits and your first PR; how Claude Code uses CLAUDE.md |
| Weekend 1 | 2. CI (done) | GitHub Actions workflow for lint, format, type check and tests; a ruleset on `main` that requires the `check` job; turn on secret scanning and push protection | CI/CD basics; reading and fixing a failed check |
| Weekend 1 | 3. Sign-in (done) | Supabase email and password sign-up, sign-in and sign-out; session kept in secure storage; keys in a git-ignored env file | Authentication; keeping secrets out of code |
| Weekend 2: core features | 4. Database | Create habits and check-ins tables as a migration; add row-level security; prove a second user can't see your data | SQL, migrations, Supabase row-level security |
| Weekend 2 | 5. Habits | Screens to create, edit, archive and delete habits | React Native screens, forms, navigation |
| Weekend 2 | 6. Check-ins and streaks | Write streak tests first, then the tick-today button and current and best streak | Test-driven development; the testing-strategy skill; time-zone edge cases |
| Weekend 3: sync and account | 7. Sync | Cache data on the phone, refresh on open and pull-to-refresh, show an offline message; check on two devices | Data fetching and caching; error states |
| Weekend 3 | 8. Reminders | A daily local notification per habit at a chosen time | Device permissions; notifications |
| Weekend 3 | 9. Delete my account | A server-side function (Supabase Edge Function or a database function that runs with elevated rights) that deletes the signed-in user's data and their auth account, because the app must never hold the service-role key. The function must take the user from the caller's login (`auth.uid()`), never from a parameter, pin its `search_path`, have execute revoked from `anon` and public, and be covered by a test showing user A cannot delete user B. Habits and check-ins cascade on delete; a Delete my account button with a confirmation; draft the privacy policy and a page describing how to delete your data | Secure server-side code; cascading deletes; store data-deletion rules |
| Weekend 4: security and release | 10. Security pass | Run the /security-review skill across the app and fix findings; turn on Dependabot; check secret scanning is still on | Finding and fixing security issues; dependency updates |
| Weekend 4 | 11. Release setup | Prerequisite: the privacy policy and data-deletion pages are published and their URLs are ready for the store listings. App icon, splash screen, bundle identifiers, EAS build profiles with the Supabase values as EAS environment variables, a GitHub Action that builds and submits on a release tag; send Android to the Play closed test and iOS to TestFlight | EAS Build and Submit; versioning; release automation; the deploy-checklist skill |
| Weeks 5 to 6: store testing | 12 and on. Tester fixes | 12 testers use the app for the 14-day Play closed test; each bug they report becomes one small PR; submit iOS for App Store review | Bug triage with the debug skill; small focused PRs; code review |
| Week 7: go live | Release | Apply for Play production access once the 14 days are done; release on both stores | Store review; handling a rejection |

Weekend 3 is the one most likely to slip: if it overruns, Delete my account moves to weekend 4 and release setup follows it. Weekends 3 and 4 were rebalanced after review: "Delete my account" is its own PR (it needs server-side code and is a store requirement), so release setup moved to weekend 4. Magic-link sign-in is left out of the MVP because it needs deep-link setup; password sign-in covers the MVP.

Every PR gets a code review and a security review before it merges, and keeps test coverage at 95% or higher: Claude reviews it with the /code-review and /security-review skills, you read the comments and ask about anything unclear, then you merge it yourself. The 14-day Play clock only starts once 12 testers have opted in, so line them up during weekend 2.

## How each PR works with Claude Code

1. Ask for that weekend's feature; Claude creates a branch.
2. Claude writes the change with you, explaining the TypeScript, React and mobile-specific parts (you already know the general programming), and opens one pull request.
3. CI runs lint, type check and tests; Claude fixes anything that fails and tells you why it failed.
4. Claude reviews the PR with the code-review skill; you read the review and ask questions.
5. You try the change on your phone in Expo Go, then merge.

Skills along the way: /code-review and /security-review on every PR, testing-strategy for the streak tests in weekend 2, a full /security-review pass in weekend 4 and before every release, debug for tester bugs, and deploy-checklist before each store submission.

## Store accounts: cost and timing

Sign up for both store accounts by the end of weekend 2: verification can take several days, and both must be ready when the first builds go out at the end of weekend 4.

| Account | Cost | When to sign up | What to know |
| --- | --- | --- | --- |
| [Google Play Console](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en-GB) | US$25, one time (confirm the current fee on the Play Console sign-up page) | By the end of weekend 2 | Needs a government ID matching your legal name and a real Android phone for verification. New personal accounts must run a closed test with at least 12 testers for 14 days before production. |
| [Apple Developer Program](https://developer.apple.com/programs/whats-included/?product=WM) | US$99 a year | By the end of weekend 2 | Needed for TestFlight and the App Store. Enrolment can take a few days. |
| Supabase, GitHub, Expo | Free | Done in weekend 1 | Free tiers cover the MVP; Supabase Pro (US$25 a month) only if you outgrow 500 MB or need no pausing. |

The Mac runs the iOS Simulator for day-to-day testing; EAS still makes the signed store builds in the cloud. A free Supabase project pauses after about [7 days of low activity](https://supabase.com/docs/guides/platform/free-project-pausing); opening the app on a weekend keeps it awake.

## What Shafqat does by hand

These steps need your own accounts, ID or payment, so Claude cannot do them.

**Weekend 1 (done)**
- [x] Install Node.js, Git and Xcode (for the iOS Simulator) on your Mac
- [x] Create free Supabase and Expo accounts
- [x] Create a Supabase project and paste its URL and publishable key into your local `.env` file (never into chat or git)

**By the end of weekend 2**
- [ ] Install Expo Go on your Android phone and try the app on it (you have no iPhone, so iOS is tested in the Simulator)
- [ ] Pay for and start verifying the Google Play Console account (needs a government ID and your Android phone; verification can take days)
- [ ] Enrol in the Apple Developer Program (US$99 a year; enrolment can take a few days)
- [ ] Line up 12 testers with Google accounts for the Play closed test. The 14-day clock only starts once they opt in. Ask a few iPhone owners for TestFlight, or skip iOS beta testing and rely on the Simulator before App Store review.

**Weekend 3 to week 7**
- [ ] Publish the privacy policy page and the data-deletion page before the closed test (Claude drafts them in PR 9; GitHub Pages hosts them for free)
- [ ] Fill in the store listings: description, screenshots, content rating, and the Play data-safety form
- [ ] Invite the testers, and remind them to keep the app installed for the full 14 days
- [ ] Press the final submit and release buttons in both store consoles

**Every PR**
- [ ] Read Claude's review, ask questions, and merge the PR yourself

## Not in the MVP

- Goals with targets ("read 20 books this year")
- Charts and history views, widgets, Apple Health or Google Fit
- Social features, sharing, Google or Apple sign-in, magic-link sign-in
- Full offline-first editing (the MVP caches data but needs a connection to save)
- To-do list

## Sources

- [Google Play testing requirements for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en-GB)
- [Apple Developer Program membership](https://developer.apple.com/programs/whats-included/?product=WM)
- [Supabase pricing](https://supabase.com/pricing) and [free project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- [Expo pricing](https://expo.dev/pricing)
