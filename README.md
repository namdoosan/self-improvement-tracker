# Clarisca Self Improvement

A local-first personal growth and learning web app: daily routine, structured
learning tracks, critical thinking, English practice, and spaced review.

> Learn something. Think about something. Remember something. Every day.

**Live demo:** <https://clarisca-tracker.netlify.app> (works offline after the
first visit; your data stays in your own browser).

Built with React 19, TypeScript, Vite, Tailwind CSS v4, Dexie (IndexedDB), and a
service worker for offline use.

- **Product spec:** [`PRD.md`](./PRD.md) (source of truth)
- **Build instructions:** [`CLAUDE_CODE_PROMPT.md`](./CLAUDE_CODE_PROMPT.md)
- **Build progress and decisions:** [`docs/IMPLEMENTATION_STATUS.md`](./docs/IMPLEMENTATION_STATUS.md)

## What it does

| Area                  | What you can do                                                                                 |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| Dashboard             | See today's routine, today's lesson, items due for review, and this week's activity             |
| My Habit Tracker      | Water, mood check-in, sleep log, period tracker (estimates only), custom habits                 |
| Daily Routine         | Editable schedule, Full Mode and Minimum Mode, week view, workout log                           |
| Knowledge Academy     | 90-day evening curriculum; first week and starter lessons written, later days labelled Planned  |
| Tech Academy          | Self-study topic list (IT and beyond), 10-hour budget per topic, logged hours, mark topics done |
| Critical Thinking Lab | Case exercises, self-review on a visible rubric, model responses after you submit               |
| English Lab           | Placement estimate (A2–C1), grammar, vocabulary, reading, speaking timer, writing practice      |
| Memory Training       | Daily assessment, lesson quizzes, flashcards, spaced review queue                               |
| Journal & Focus       | Journal with search, date filters and mood tags, focus timer, self-reported distractions        |
| Knowledge Vault       | Notes, concepts, questions, and links with tags and search                                      |
| Progress & Analytics  | XP, levels, achievements, habit consistency (7D–1Y), trends from what you recorded              |
| Settings              | Theme, storage, backup export, restore, delete all data                                         |

## Privacy

Single-user and local-first. No account, no backend, no analytics, no AI API.
Everything you record stays in this browser's IndexedDB storage. It is **not**
synced between devices and is **not** encrypted by the app: anyone with access to
the browser profile can read it.

## Requirements

- Node.js 22 or newer (developed on Node 22.23)
- npm 10 or newer

## Setup and running

```bash
npm install
npm run dev        # development server at http://localhost:5173
```

To use the app day to day, run the production build (this is what works offline):

```bash
npm run build
npm run preview    # http://localhost:4173
```

## Installing and using offline

The app is a Progressive Web App. After it has been opened once online from a
production build (`npm run preview` or any static host serving `dist/`), it
can open without a network connection. In Chrome or Edge, use **Install** in the
address bar to add it as an app; on a phone, use **Add to Home Screen**.
Installation depends on the browser; the app works as a normal web page where it
is not available.

When a new version is available, a notice appears. It updates only when you
press **Update now**, so it never interrupts a lesson or quiz.

The development server (`npm run dev`) does not register the service worker.

## Hosting on Netlify (free)

`netlify.toml` holds the settings: build command, `dist` folder, the single-page
app redirect, and cache headers so updates reach installed copies.

- **From this computer:** after `npx netlify-cli login` once, `npm run deploy`
  builds and publishes to the linked site (`.netlify/` holds the link).
- **Quickest:** run `npm run build`, then drag the `dist` folder onto
  <https://app.netlify.com/drop>. Repeat for each new version.
- **Automatic:** push this repository to GitHub (or GitLab), then in Netlify
  choose **Add new site → Import an existing project** and pick the repository.
  Netlify reads `netlify.toml`; every push publishes a new version.

Netlify serves HTTPS, which installing the app and offline support need. Data
still lives only in each browser: your phone and laptop keep separate data. Use
backup export and restore to move it.

## Backing up your data

Browser data can be lost if site data is cleared, the browser profile is
removed, or the device runs out of space. To protect it:

1. Open **Settings → Export a backup → Export my data**. A file named
   `clarisca-backup-YYYY-MM-DD.json` is downloaded. Keep it somewhere safe.
2. Optionally press **Request persistent storage** so the browser is less likely
   to clear data automatically. It still cannot be guaranteed.
3. To restore (also on another device): **Settings → Restore from a backup**,
   choose the file, check the preview, then choose:
   - **Merge**: adds records that are not on this device; nothing local is changed.
   - **Replace**: deletes everything on this device and restores the backup
     (type `REPLACE` to confirm).

   The file is validated first. A restore either completes fully or changes nothing.

The dashboard reminds you when there is data and no export in the last 14 days.

## Scripts

| Script                 | What it does                                                      |
| ---------------------- | ----------------------------------------------------------------- |
| `npm run dev`          | Vite development server                                           |
| `npm run build`        | Typecheck, then production build with service worker into `dist/` |
| `npm run preview`      | Serve the production build locally                                |
| `npm run typecheck`    | TypeScript project check (`tsc -b`)                               |
| `npm run lint`         | oxlint (React, hooks, TypeScript, jsx-a11y)                       |
| `npm run format`       | Format with Prettier                                              |
| `npm run format:check` | Verify formatting                                                 |
| `npm test`             | Unit and component tests (Vitest + React Testing Library)         |
| `npm run test:watch`   | Tests in watch mode                                               |
| `npm run check`        | Lint + format check + tests + production build                    |

**Release check (optional, needs Python Playwright and Microsoft Edge):** with
`npx vite preview --port 4318 --strictPort` running against a fresh build, run
`python scripts/verify_release.py`. It checks offline launch and runs an axe-core
accessibility scan (WCAG 2.1 A/AA) on 25 routes in light and dark mode.

## Stack

React 19 · TypeScript 7 · Vite 8 · Tailwind CSS v4 · React Router 8 · Dexie 4
(IndexedDB) · vite-plugin-pwa (Workbox) · Lucide icons · Vitest + React Testing
Library · oxlint · Prettier.

## Project structure

```text
src/
  app/            Shell: layouts, navigation config, providers, router, PWA prompt
  components/
    shared/       App building blocks (PageHeader, Markdown, dialogs, states, meters)
    ui/           Primitives following shadcn/ui conventions (button, card, dialog, field)
  content/        Bundled, versioned content: lessons, questions, curriculum, English,
                  critical-thinking exercises, validation
  database/       Dexie schema and migrations, seed, backup, typed repositories
                  (the only code that touches IndexedDB)
  features/       One folder per module: pages and feature hooks
  hooks/          Reusable React hooks
  lib/            Pure utilities (local dates, markdown parser, ids, theme)
  services/       Pure, unit-tested logic: scoring, scheduling, XP, analytics,
                  placement estimate, backup validation, focus timer
  sw.ts           Service worker (precache only; no user data)
  test/           Test setup and render helpers
scripts/          Release verification (offline + accessibility)
```

## Conventions

- Import from `src` with the `@/` alias.
- Schema changes add a new Dexie version in `src/database/db.ts`; released
  versions are never edited, so existing user data migrates forward.
- Date keys use the device's local date (`toLocalDateKey`), never `toISOString()`.
- XP is awarded only through stable event keys inside the same transaction as
  the progress it rewards.
- Content is validated by `src/content/content.test.ts`; planned lessons are
  never presented as written.
- Design tokens live in `src/index.css` (shadcn/ui names plus `--sage` and
  `--gold`). `--gold` is decorative only.

## Known limitations

- Content: the first week and a psychology lesson are written; the
  other curriculum days are labelled Planned. Lessons were written and checked by
  the implementing agent against named sources; a human subject-matter review is
  recommended.
- No listening activities yet, and no audio recording for speaking (PRD §8.3
  allows this in the MVP).
- Data is per browser and per device; there is no sync. Restoring a backup is the
  way to move data.
- Browser storage is not encrypted by the app.
- `npm audit` reports a moderate issue in `minimatch`, used only at build time
  by the service-worker tooling; it is not shipped to the browser. The suggested
  fix downgrades the PWA plugin to an incompatible version, so it is not applied.
- The project folder name contains an apostrophe, which breaks the PWA plugin's
  generated-service-worker mode; the app uses its own `src/sw.ts` instead.
- Playwright end-to-end tests are not part of `npm run check`; the release check
  script covers offline launch and accessibility.
