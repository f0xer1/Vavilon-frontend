# Vavilon — frontend

A language-learning PWA: flashcards and notes grouped into blocks and courses, with spaced repetition (1 → 3 → 7 → 14 days, then ×2).

Works offline: all data lives on the device (IndexedDB); the backend is only needed for syncing between devices and for backups.

## Stack

React 19, Vite 8, TypeScript 7, Mantine 9, React Router 8, Dexie (IndexedDB), vite-plugin-pwa, Vitest, Biome.

## Getting started

```sh
npm install
cp .env.example .env
npm run dev
```

`VITE_API_URL` is the backend address. Locally that is `Vavilon-backend` (`npm run dev`); create the user to sign in with via `npm run user:create` in the backend.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | dev server at `http://localhost:5173` |
| `npm run build` | type check and production build into `dist/`; fails without `VITE_API_URL` |
| `npm run check` | types, Biome and tests |
| `npm run format` | Biome auto-formatting |

## Structure

```
src/
  app/                  providers, routing, theme, sign-in guard
    layout/             shell with the bottom tab bar
  components/           shared components grouped by topic
    page/ dialogs/ banners/ blocks/ courses/ notes/ speech/ session/
  screens/              screens, each in its own folder with its parts
    today/ library/ course/ block/ item-editor/ import/ schedule/ profile/ session/ login/
  db/                   IndexedDB (Dexie): schema, courses, blocks, items, progress, settings, sessions, backup, hooks
  sync/                 API client, change exchange with the server, automatic sync
  lib/                  pure logic with tests: dates, intervals, session engine, answers, hidden text, list import
```

## How it works

- **Block progress is an event log.** Events (`completed`, `reset`, `rescheduled`) are only appended and store the state after themselves; a block's state is its latest counted event. So reviews on two devices never overwrite each other, and settings changes only apply going forward.
- **Sync.** Every record has `updatedAt` / `deletedAt`; records changed locally are marked `dirty`. `POST /api/sync` sends changes in batches (up to 500 records and ~1.5 MB) and pulls new server records by cursor; on conflict the newer record wins.
- **Review dates** are `YYYY-MM-DD` strings in local time; a new day starts at 04:00 (configurable).
- **Security.** The session token is stored in IndexedDB and sent in the `Authorization` header. A strict CSP is added to `index.html` at build time; the other headers live in `vercel.json`. Note markdown is rendered without raw HTML.

## Deploy (Vercel)

1. Create a Vercel project from this repository (Framework: Vite).
2. Set the environment variable `VITE_API_URL=https://<backend>.vercel.app`.
3. Add the frontend address to the backend's `FRONTEND_ORIGINS`.

## Installing on iPhone

Open the site in Safari → Share → Add to Home Screen. From then on launch it only from the icon (it has storage separate from Safari) and sign in there.
