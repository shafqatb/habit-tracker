# habit-tracker

A personal habit tracker for iOS and Android, built with Expo (React Native + TypeScript). See [CLAUDE.md](CLAUDE.md) for project context and [docs/ROADMAP.md](docs/ROADMAP.md) for the plan.

## Run it locally

Requires Node.js 22.13 or newer (`nvm use` picks it up from `.nvmrc`). For the iOS Simulator you also need Xcode; for a real phone, install Expo Go.

```bash
npm install
cp .env.example .env   # then fill in your Supabase values, see docs/SUPABASE.md
npm start          # then press i for the iOS Simulator, or scan the QR code with Expo Go
```

## Checks

```bash
npm run check      # lint + Prettier + type check + tests with a 95% coverage threshold
npm test           # tests only (watch-free)
```
