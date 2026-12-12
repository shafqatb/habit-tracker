# Habit tracker MVP roadmap

You are an experienced programmer who is new to TypeScript and mobile app development, so the plan skips programming basics and spends the time on those two. The MVP is built in 3 weekends of 3 to 4 pull requests each, then 2 to 3 weeks of store testing. The app can be live in both stores about 5 to 6 weeks after starting. A PR that doesn't fit moves to the next weekend and pushes go-live back by about a week.

## Build and release plan

| When | PR | Steps | Skill you learn |
| --- | --- | --- | --- |
| Weekend 1: foundation | 1. Project setup | Create the Expo app with TypeScript; add ESLint and Prettier; write a CLAUDE.md; run it in Expo Go and the iOS Simulator | Git branches, commits and your first PR; how Claude Code uses CLAUDE.md |
| Weekend 1 | 2. CI | Add a GitHub Actions workflow for lint, type check and tests; protect the main branch so failing PRs can't merge | CI/CD basics; reading and fixing a failed check |
| Weekend 1 | 3. Sign-in | Connect Supabase; build sign-up, sign-in and sign-out screens; keep keys in a git-ignored env file and GitHub secrets | Authentication; keeping secrets out of code |
| Weekend 2: core features | 4. Database | Create habits and check-ins tables as a migration; add row-level security; prove a second user can't see your data | SQL, migrations, Supabase row-level security |
| Weekend 2 | 5. Habits | Screens to create, edit, archive and delete habits | React Native screens, forms, navigation |
| Weekend 2 | 6. Check-ins and streaks | Write streak tests first, then the tick-today button and current and best streak | Test-driven development; the testing-strategy skill; time-zone edge cases |
| Weekend 3: sync and release | 7. Sync | Cache data on the phone, refresh on open and pull-to-refresh, show an offline message; check on two devices | Data fetching and caching; error states |
| Weekend 3 | 8. Reminders | A daily local notification per habit at a chosen time | Device permissions; notifications |
| Weekend 3 | 9. Security pass | Run the /security-review skill and fix findings; turn on Dependabot and secret scanning; add Delete my account | Finding and fixing security issues; dependency updates |
| Weekend 3 | 10. Release setup | App icon, splash screen, privacy policy link, EAS build profiles, a GitHub Action that builds and submits on a release tag; send Android to the Play closed test and iOS to TestFlight | EAS Build and Submit; versioning; release automation; the deploy-checklist skill |
| Weeks 4 to 5: store testing | 11 and on. Tester fixes | 12 testers use the app for the 14-day Play closed test; each bug they report becomes one small PR; submit iOS for App Store review | Bug triage with the debug skill; small focused PRs; code review |
| Week 6: go live | Release | Apply for Play production access once the 14 days are done; release on both stores | Store review; handling a rejection |

Every PR gets a code review before it merges: Claude reviews it with the /code-review skill, you read the comments and ask about anything unclear, then you merge it yourself. The 14-day Play clock only starts once 12 testers have opted in, so line them up during weekend 2.

## How each PR works with Claude Code

1. Ask for that weekend's feature; Claude creates a branch.
2. Claude writes the change with you, explaining the TypeScript, React and mobile-specific parts (you already know the general programming), and opens one pull request.
3. CI runs lint, type check and tests; Claude fixes anything that fails and tells you why it failed.
4. Claude reviews the PR with the code-review skill; you read the review and ask questions.
5. You try the change on your phone in Expo Go, then merge.

Skills along the way: /code-review on every PR, testing-strategy for the streak tests in weekend 2, /security-review in weekend 3 and before every release, debug for tester bugs, and deploy-checklist before each store submission.

## Store accounts: cost and timing

Sign up for both store accounts before weekend 1: verification can take several days, and both must be ready when the first builds go out at the end of weekend 3.

| Account | Cost | When to sign up | What to know |
| --- | --- | --- | --- |
| [Google Play Console](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en-GB) | US$25, one time | Before weekend 1 | Needs a government ID matching your legal name and a real Android phone for verification. New personal accounts must run a closed test with at least 12 testers for 14 days before production. |
| [Apple Developer Program](https://developer.apple.com/programs/whats-included/?product=WM) | US$99 a year | Before weekend 1 | Needed for TestFlight and the App Store. Enrolment can take a few days. |
| Supabase, GitHub, Expo | Free | Before weekend 1 | Free tiers cover the MVP; Supabase Pro (US$25 a month) only if you outgrow 500 MB or need no pausing. |

The Mac runs the iOS Simulator for day-to-day testing; EAS still makes the signed store builds in the cloud. A free Supabase project pauses after about [7 days of low activity](https://supabase.com/docs/guides/platform/free-project-pausing); opening the app on a weekend keeps it awake.

## What Shafqat does by hand

These steps need your own accounts, ID or payment, so Claude cannot do them.

**Before weekend 1**
- [ ] Install Node.js LTS, Git and Xcode (for the iOS Simulator) on your Mac, and Expo Go on your phone
- [ ] Create free Supabase and Expo accounts
- [ ] Pay for and start verifying the Google Play Console account
- [ ] Enrol in the Apple Developer Program

**Weekend 2**
- [ ] Recruit 12 testers with Google accounts for the Play closed test, plus a few iPhone users for TestFlight
- [ ] Paste the Supabase URL and anon key into the local env file when Claude asks, never into chat or git

**Weekend 3 to week 6**
- [ ] Publish the privacy policy page (Claude drafts it; GitHub Pages hosts it for free)
- [ ] Fill in the store listings: description, screenshots, content rating
- [ ] Invite the testers, and remind them to keep the app installed for the full 14 days
- [ ] Press the final submit and release buttons in both store consoles

**Every PR**
- [ ] Read Claude's review, ask questions, and merge the PR yourself

## Not in the MVP

- Goals with targets ("read 20 books this year")
- Charts and history views, widgets, Apple Health or Google Fit
- Social features, sharing, Google or Apple sign-in
- Full offline-first editing (the MVP caches data but needs a connection to save)
- To-do list

## Sources

- [Google Play testing requirements for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en-GB)
- [Google Play developer fee](https://primetestlab.com/blog/google-play-developer-fee)
- [Apple Developer Program membership](https://developer.apple.com/programs/whats-included/?product=WM)
- [Supabase pricing](https://supabase.com/pricing) and [free project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- [Expo pricing](https://expo.dev/pricing)
